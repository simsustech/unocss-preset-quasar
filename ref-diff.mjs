// Re-render the SAME DOM with quasar.css and with the preset, then diff the
// computed box metrics of every element. What differs is the defect list.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { readFileSync, writeFileSync } from 'node:fs'

const QUASAR_CSS = readFileSync(
  'packages/preset/node_modules/quasar/dist/quasar.css',
  'utf8'
)
const PRESET_CSS = readFileSync(
  'docs-showcase/gallery-app/dist/assets/index-Ayh54Yk6.css',
  'utf8'
)

const WRAP = (css, body) => `<!doctype html><html><head><meta charset="utf-8">
<style>${css}</style>
<style>body{margin:0;padding:0}.probe{padding:16px;width:1200px}</style>
</head><body><div class="probe">${body}</div></body></html>`

const PROBE = () => {
  const out = []
  const els = document.querySelectorAll('[data-probe]')
  for (const e of els) {
    const s = getComputedStyle(e)
    const b = e.getBoundingClientRect()
    out.push({
      sel: e.getAttribute('data-probe'),
      tag: e.tagName.toLowerCase(),
      cls: e.className.toString().slice(0, 40),
      box: [Math.round(b.width), Math.round(b.height)],
      pad: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(
        ' '
      ),
      mar: [s.marginTop, s.marginRight, s.marginBottom, s.marginLeft].join(' '),
      gap: s.rowGap + '/' + s.columnGap,
      font: s.fontSize + '/' + s.lineHeight,
      radius: s.borderTopLeftRadius
    })
  }
  return out
}

/** Tag every element with a stable path so the two renders can be compared. */
const TAG = () => {
  const walk = (el, path) => {
    let i = 0
    for (const child of el.children) {
      const tag = child.tagName.toLowerCase()
      if (tag === 'input' && child.type)
        child.setAttribute(
          'data-probe',
          (path + '>' + tag + '.' + child.type).slice(0, 120)
        )
      else
        child.setAttribute(
          'data-probe',
          (path + '>' + tag + ':' + i).slice(0, 120)
        )
      walk(child, child.getAttribute('data-probe'))
      i++
    }
  }
  walk(document.body, 'b')
  return document.querySelectorAll('[data-probe]').length
}

const files = readFileSync('/tmp/dom-list.txt', 'utf8').trim().split('\n')
const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const report = {}

for (const id of files) {
  const body = readFileSync(`/tmp/dom/${id}.html`, 'utf8')
  const row = {}
  for (const [name, css] of [
    ['quasar', QUASAR_CSS],
    ['preset', PRESET_CSS]
  ]) {
    const page = await b.newPage({ viewport: { width: 1260, height: 900 } })
    await page.setContent(WRAP(css, body), { waitUntil: 'load' })
    await page.waitForTimeout(150)
    await page.evaluate(TAG)
    row[name] = await page.evaluate(PROBE)
    await page.close()
  }
  const q = new Map(row.quasar.map((e) => [e.sel, e]))
  const diffs = []
  for (const e of row.preset) {
    const o = q.get(e.sel)
    if (!o) continue
    for (const k of ['pad', 'mar', 'gap', 'font']) {
      if (String(o[k]) !== String(e[k]))
        diffs.push({ sel: e.sel, cls: e.cls, k, quasar: o[k], preset: e[k] })
    }
    if (
      Math.abs(o.box[0] - e.box[0]) > 4 ||
      Math.abs(o.box[1] - e.box[1]) > 4
    ) {
      diffs.push({
        sel: e.sel,
        cls: e.cls,
        k: 'box',
        quasar: o.box.join('x'),
        preset: e.box.join('x')
      })
    }
  }
  report[id] = diffs
  console.log(id, 'diffs:', diffs.length)
  writeFileSync(`/tmp/diff-${id}.json`, JSON.stringify(diffs, null, 1))
}
await b.close()
writeFileSync('/tmp/diff-all.json', JSON.stringify(report, null, 1))
