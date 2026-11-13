// The honest comparison: take the REAL rendered DOM out of the gallery, strip
// the gallery's own chrome, then re-render that same markup twice — once with
// quasar.css and once with the preset's sheet. Only style differences remain.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const QUASAR_CSS = 'packages/preset/node_modules/quasar/dist/quasar.css'
const PRESET_CSS = 'docs-showcase/gallery-app/dist/assets/index-Ayh54Yk6.css'

const SECTIONS = [
  'QBtn',
  'QField',
  'QCheckbox',
  'QToggle',
  'QItem',
  'QSelect',
  'QInput'
]

const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://127.0.0.1:8138/', { waitUntil: 'load', timeout: 90000 })
await p.waitForTimeout(800)

mkdirSync('/tmp/dom', { recursive: true })
for (const id of SECTIONS) {
  // the section's markup only: the examples' own wrapper divs, no gallery chrome
  const html = await p.evaluate((sel) => {
    const sec = document.querySelector(`#${sel}`)
    if (!sec) return ''
    const clone = sec.cloneNode(true)
    for (const h of clone.querySelectorAll('.rg-sh, .rg-exh, .rg-anchor'))
      h.remove()
    return clone.innerHTML
  }, id)
  writeFileSync(`/tmp/dom/${id}.html`, html)
  console.log(id, html.length, 'bytes')
}
await b.close()
