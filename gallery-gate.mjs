// Gate: the gallery renders, in both schemes, with no console error, and every
// component in the slice is present. Exit 0 only when all of that holds.
//
// A kernel sandbox reaches the web through a TLS-intercepting proxy, so the
// webfont host fails certificate verification here and nowhere else. Errors the
// bundle itself can cause still fail the gate; a blocked third-party host is
// printed, never silently dropped. `--insecure-tls` accepts the proxy's
// certificate, which is what makes the Geist woff2 an observation.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

import { chromium } from './probes/lib/playwright.mjs'

const INSECURE_TLS = process.argv.includes('--insecure-tls')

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
await new Promise((r) => srv.listen(0, '127.0.0.1', r))
const PORT = srv.address().port

let failed = 0
const check = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  ' + detail : ''}`)
  if (!ok) failed += 1
}

const browser = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: INSECURE_TLS
  })
  const page = await context.newPage()
  // Errors the page itself can cause; third-party hosts are reported separately.
  const mine = []
  const theirs = new Map()
  const webfonts = []
  const local = (u) => !u || u.startsWith(`http://127.0.0.1:${PORT}`)
  const host = (u) => u.split('/')[2] ?? u
  page.on('console', (m) => {
    if (m.type() !== 'error') return
    const url = m.location().url
    if (local(url)) mine.push(`${m.text().slice(0, 80)} @ ${url || 'inline'}`)
    else theirs.set(host(url), m.text().slice(0, 80))
  })
  page.on('pageerror', (e) =>
    mine.push('pageerror: ' + e.message.slice(0, 100))
  )
  page.on('requestfailed', (r) => {
    const u = r.url()
    const why = r.failure()?.errorText ?? 'failed'
    if (local(u)) mine.push(`${u} ${why}`)
    else theirs.set(host(u), why)
  })
  page.on('response', (r) => {
    if (r.status() === 200 && /\.woff2?(\?|$)/.test(r.url()))
      webfonts.push(r.url())
  })
  await page.goto(`http://127.0.0.1:${PORT}/`, {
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
    mine.length === 0,
    mine.slice(0, 2).join(' | ')
  )
  for (const [h, why] of theirs)
    console.log(`# ${theme}: third-party host unreachable: ${h} (${why})`)
  const fonts = webfonts.filter((u) => /geist/i.test(u) || /bunny/.test(u))
  console.log(
    `# ${theme}: webfonts fetched ${webfonts.length} (${fonts.length} from the Geist host)`
  )
  if (INSECURE_TLS)
    check(
      `${theme}: Geist woff2 is really fetched`,
      fonts.length > 0,
      `${fonts.length} files`
    )
  await context.close()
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
