// Capture the gallery: one image per component section, plus full-width overviews
// in both themes. The sticky header is hidden for the crops so it cannot overlap
// a tall section.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const DIST =
  '/home/stefan/Projects/unocss-preset-quasar/.worktrees/raster-style/docs-showcase/gallery-app/dist'
const OUT =
  '/home/stefan/Projects/unocss-preset-quasar/.worktrees/raster-style/gallery-shots'
const T = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2'
}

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
await new Promise((r) => srv.listen(8141, '127.0.0.1', r))

const browser = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const errors = []

for (const theme of ['light', 'dark']) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120))
  })
  page.on('pageerror', (e) =>
    errors.push('pageerror: ' + e.message.slice(0, 120))
  )
  await page.goto('http://127.0.0.1:8141/', {
    waitUntil: 'load',
    timeout: 90000
  })
  await page.waitForTimeout(700)

  // pick the theme in the gallery's own switcher
  await page.evaluate((t) => {
    const btn = Array.from(document.querySelectorAll('.rg-seg button')).find(
      (b) => b.textContent.trim() === t
    )
    btn?.click()
  }, theme)
  await page.waitForTimeout(400)
  await page.evaluate(() => {
    document.querySelector('.rg-header').style.display = 'none'
  })
  await page.waitForTimeout(200)

  await page.screenshot({ path: `${OUT}/${theme}-top.png` })
  const ids = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.rg-section')).map((s) => s.id)
  )
  for (const [i, id] of ids.entries()) {
    const el = page.locator(`#${id}`)
    await el
      .screenshot({
        path: `${OUT}/${theme}-${String(i).padStart(2, '0')}-${id}.png`
      })
      .catch(() => {})
  }
  const info = await page.evaluate(() => ({
    sections: document.querySelectorAll('.rg-section').length,
    examples: document.querySelectorAll('.rg-row').length,
    qBtns: document.querySelectorAll('.q-btn').length,
    qFields: document.querySelectorAll('.q-field').length,
    qItems: document.querySelectorAll('.q-item').length,
    qCards: document.querySelectorAll('.q-card').length,
    qTables: document.querySelectorAll('.q-table').length,
    btnRadius: getComputedStyle(document.body)
      .getPropertyValue('--q-btn-radius')
      .trim(),
    font: getComputedStyle(document.body).fontFamily.split(',')[0],
    ground: getComputedStyle(document.body).backgroundColor
  }))
  console.log(theme, JSON.stringify(info))
  await page.close()
}

console.log('console errors:', errors.length, errors.slice(0, 4))
await browser.close()
srv.close()
