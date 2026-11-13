// A spacing audit anyone can re-run: does any pair of sibling controls touch, and
// is any control smaller than a comfortable target? Reports the numbers.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
const DIST = new URL('./docs-showcase/gallery-app/dist', import.meta.url)
  .pathname
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const srv = createServer(async (q, r) => {
  const path = q.url === '/' ? '/index.html' : q.url.split('?')[0]
  try {
    const buf = await readFile(join(DIST, path))
    r.writeHead(200, {
      'content-type': T[extname(path)] || 'application/octet-stream'
    })
    r.end(buf)
  } catch {
    r.writeHead(404)
    r.end('')
  }
})
await new Promise((r) => srv.listen(8144, '127.0.0.1', r))
const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://127.0.0.1:8144/', { waitUntil: 'load', timeout: 90000 })
await p.waitForTimeout(800)
const out = await p.evaluate(() => {
  const controls = Array.from(
    document.querySelectorAll(
      '.q-btn, .q-checkbox, .q-toggle, .q-field, .q-input'
    )
  )
  const rects = controls
    .map((e) => ({ e, r: e.getBoundingClientRect() }))
    .filter((x) => x.r.width > 0)
  // pairs that overlap (a real collision)
  let collisions = []
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].r,
        c = rects[j].r
      const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left)
      const oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top)
      const nested =
        rects[i].e.contains(rects[j].e) || rects[j].e.contains(rects[i].e)
      if (ox > 2 && oy > 2 && !nested)
        collisions.push({
          a: rects[i].e.className.toString().slice(0, 24),
          b: rects[j].e.className.toString().slice(0, 24),
          ox: Math.round(ox),
          oy: Math.round(oy)
        })
    }
  }
  // controls whose own height is under 24px (too small to tap or read)
  const small = rects
    .filter((x) => x.r.height > 0 && x.r.height < 24)
    .map((x) => ({
      cls: x.e.className.toString().slice(0, 30),
      h: Math.round(x.r.height)
    }))
  return {
    controls: rects.length,
    collisions: collisions.slice(0, 12),
    collisionCount: collisions.length,
    small: small.slice(0, 8)
  }
})
console.log(JSON.stringify(out, null, 1))
await b.close()
srv.close()
