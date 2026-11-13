// Gate: the gallery renders, in both schemes, with no console error, and every
// component in the slice is present. Exit 0 only when all of that holds.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default

const DIST = new URL('./docs-showcase/gallery-app/dist', import.meta.url)
  .pathname
const T = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2'
}
const EXPECTED = 41

const srv = createServer(async (q, r) => {
  const p = q.url === '/' ? '/index.html' : q.url.split('?')[0]
  try {
    const b = await readFile(join(DIST, p))
    r.writeHead(200, {
      'content-type': T[extname(p)] || 'application/octet-stream'
    })
    r.end(b)
  } catch {
    r.writeHead(404)
    r.end('')
  }
})
await new Promise((r) => srv.listen(8137, '127.0.0.1', r))

let failed = 0
const check = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  ' + detail : ''}`)
  if (!ok) failed += 1
}

const browser = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 100))
  })
  page.on('pageerror', (e) =>
    errors.push('pageerror: ' + e.message.slice(0, 100))
  )
  await page.goto('http://127.0.0.1:8137/', {
    waitUntil: 'load',
    timeout: 90000
  })
  await page.waitForTimeout(700)
  await page.evaluate((t) => {
    Array.from(document.querySelectorAll('.rg-seg button'))
      .find((b) => b.textContent.trim() === t)
      ?.click()
  }, theme)
  await page.waitForTimeout(400)

  const s = await page.evaluate(() => ({
    sections: document.querySelectorAll('.rg-section').length,
    examples: document.querySelectorAll('.rg-row').length,
    qBtns: document.querySelectorAll('.q-btn').length,
    qFields: document.querySelectorAll('.q-field').length,
    qItems: document.querySelectorAll('.q-item').length,
    qCards: document.querySelectorAll('.q-card').length,
    qTables: document.querySelectorAll('.q-table').length,
    qToggles: document.querySelectorAll('.q-toggle').length,
    qCheckboxes: document.querySelectorAll('.q-checkbox').length,
    emptyIcons: Array.from(document.querySelectorAll('.q-icon')).filter(
      (i) => i.textContent.trim().length > 0 && !i.querySelector('svg,img')
    ).length,
    btnRadius: getComputedStyle(document.body)
      .getPropertyValue('--q-btn-radius')
      .trim(),
    font: getComputedStyle(document.body).fontFamily.split(',')[0],
    ground: getComputedStyle(document.body).backgroundColor
  }))
  check(
    `${theme}: ${EXPECTED} component sections`,
    s.sections === EXPECTED,
    String(s.sections)
  )
  check(`${theme}: examples rendered`, s.examples >= 200, String(s.examples))
  check(
    `${theme}: controls present (q-btn/q-field/q-item/q-card/q-table)`,
    s.qBtns > 300 &&
      s.qFields > 100 &&
      s.qItems > 50 &&
      s.qCards > 40 &&
      s.qTables > 0,
    `${s.qBtns}/${s.qFields}/${s.qItems}/${s.qCards}/${s.qTables}`
  )
  check(
    `${theme}: Raster tokens are what is drawn`,
    s.btnRadius === '3px' && s.font === 'Geist',
    `${s.btnRadius} ${s.font}`
  )
  check(
    `${theme}: scheme applied`,
    theme === 'dark' ? isDark(s.ground) : !isDark(s.ground),
    s.ground
  )
  // An icon that renders its own name is the failure mode a bare `icon="eco"` produces
  check(
    `${theme}: no icon renders as its name`,
    s.emptyIcons === 0,
    `${s.emptyIcons} text-only glyphs`
  )
  check(
    `${theme}: no console errors`,
    errors.length === 0,
    errors.slice(0, 2).join(' | ')
  )
  await page.close()
}
await browser.close()
srv.close()

function isDark(rgb) {
  const n = rgb.match(/\d+/g)?.map(Number) ?? [255]
  return (n[0] + n[1] + n[2]) / 3 < 128
}

console.log(
  failed === 0 ? '\ngallery gate passed' : `\n${failed} check(s) failed`
)
process.exit(failed === 0 ? 0 : 1)
