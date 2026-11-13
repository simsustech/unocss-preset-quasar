// The labeled-field overlap, measured against quasar.css for the same field.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { readFileSync } from 'node:fs'

const QUASAR = readFileSync(
  'packages/preset/node_modules/quasar/dist/quasar.css',
  'utf8'
)
const PRESET = readFileSync(
  'docs-showcase/gallery-app/dist/assets/index-Ayh54Yk6.css',
  'utf8'
)

const FIELD = (variant) => `
<div class="q-field q-field--${variant} q-field--labeled q-field--float" style="max-width:300px;margin:16px">
  <div class="q-field__inner"><div class="q-field__control"><div class="q-field__control-container">
    <label class="q-field__label">Label</label>
    <input class="q-field__native" value="Field content">
  </div></div></div>
</div>`

const probe = () => {
  const f = document.querySelector('.q-field')
  const label = f.querySelector('.q-field__label')
  const native = f.querySelector('.q-field__native')
  const control = f.querySelector('.q-field__control')
  const cc = f.querySelector('.q-field__control-container')
  const r = (e) => {
    const b = e.getBoundingClientRect()
    return {
      t: Math.round(b.top),
      b: Math.round(b.bottom),
      h: Math.round(b.height)
    }
  }
  const cs = (e, p) => getComputedStyle(e).getPropertyValue(p)
  return {
    control: r(control),
    container: r(cc),
    label: r(label),
    native: r(native),
    labelPadTop: cs(label, 'padding-top'),
    ccPadTop: cs(cc, 'padding-top'),
    nativePad: `${cs(native, 'padding-top')} ${cs(native, 'padding-bottom')}`,
    labelLineH: cs(label, 'line-height'),
    labelFont: cs(label, 'font-size'),
    overlap: Math.round(
      Math.min(r(label).b, r(native).b) - Math.max(r(label).t, r(native).t)
    )
  }
}

const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
for (const variant of ['filled', 'outlined', 'standard']) {
  const rows = {}
  for (const [name, css] of [
    ['quasar', QUASAR],
    ['preset', PRESET]
  ]) {
    const p = await b.newPage({ viewport: { width: 700, height: 300 } })
    await p.setContent(
      `<style>${css}</style><style>body{margin:0}</style>${FIELD(variant)}`,
      { waitUntil: 'load' }
    )
    await p.waitForTimeout(100)
    rows[name] = await p.evaluate(probe)
    await p.close()
  }
  console.log(`\n=== ${variant} ===`)
  for (const k of Object.keys(rows.quasar)) {
    const a = JSON.stringify(rows.quasar[k]),
      c = JSON.stringify(rows.preset[k])
    console.log(
      `${a === c ? 'same ' : 'DIFF '} ${k.padEnd(12)} quasar=${a}  preset=${c}`
    )
  }
}
await b.close()
