// Render the SAME markup twice: once with Quasar's own quasar.css, once with the
// preset. Anything that differs is a defect to fix, not taste.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { readFileSync, writeFileSync } from 'node:fs'

const QUASAR_CSS =
  '/home/stefan/Projects/unocss-preset-quasar/.worktrees/raster-style/packages/preset/node_modules/quasar/dist/quasar.css'
const PRESET_CSS =
  '/home/stefan/Projects/unocss-preset-quasar/.worktrees/raster-style/docs-showcase/gallery-app/dist/assets/index-Ayh54Yk6.css'

const MARKUP = `
<div class="q-pa-md">
  <div class="q-gutter-sm" id="gutter">
    <div class="q-checkbox"><div class="q-checkbox__inner q-checkbox__inner--truthy"><svg class="q-checkbox__svg" viewBox="0 0 18 18"><path d="M2 6l5 5 9-9" stroke="currentColor" fill="none" stroke-width="2"/></svg></div><div class="q-checkbox__label">Teal</div></div>
    <div class="q-checkbox"><div class="q-checkbox__inner"><svg class="q-checkbox__svg" viewBox="0 0 18 18"><path d="M2 6l5 5 9-9" stroke="currentColor" fill="none" stroke-width="2"/></svg></div><div class="q-checkbox__label">Orange</div></div>
    <div class="q-checkbox"><div class="q-checkbox__inner"></div><div class="q-checkbox__label">Red</div></div>
  </div>

  <div class="q-gutter-sm" id="gutter-btns" style="margin-top:20px">
    <button class="q-btn q-btn--standard q-btn--rectangle" id="btn"><span class="q-btn__content"><span>Standard</span></span></button>
    <button class="q-btn q-btn--standard q-btn--rectangle q-btn--outline" id="btn-outline"><span class="q-btn__content"><span>Outline</span></span></button>
  </div>

  <div class="q-field q-field--filled q-field--labeled" id="field" style="margin-top:20px;max-width:300px">
    <div class="q-field__inner">
      <div class="q-field__control">
        <div class="q-field__control-container">
          <label class="q-field__label">Label</label>
          <input class="q-field__native" value="Field content">
        </div>
      </div>
      <div class="q-field__bottom">Field hint</div>
    </div>
  </div>
</div>`

const page = (css) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${MARKUP}</body></html>`

writeFileSync('/tmp/ref.html', page(readFileSync(QUASAR_CSS, 'utf8')))
writeFileSync('/tmp/preset.html', page(readFileSync(PRESET_CSS, 'utf8')))

const PROBE = () => {
  const rect = (sel) => {
    const e = document.querySelector(sel)
    if (!e) return null
    const b = e.getBoundingClientRect()
    return {
      x: Math.round(b.x),
      y: Math.round(b.y),
      w: Math.round(b.width),
      h: Math.round(b.height)
    }
  }
  const pad = (sel) => {
    const e = document.querySelector(sel)
    if (!e) return null
    const s = getComputedStyle(e)
    return `${s.paddingTop} ${s.paddingRight} ${s.paddingBottom} ${s.paddingLeft}`
  }
  const mar = (sel) => {
    const e = document.querySelector(sel)
    if (!e) return null
    const s = getComputedStyle(e)
    return `${s.marginTop} ${s.marginRight} ${s.marginBottom} ${s.marginLeft}`
  }
  const kids = (sel) =>
    Array.from(document.querySelectorAll(sel)).map((e) =>
      Math.round(e.getBoundingClientRect().x)
    )
  return {
    gutterKidsX: kids('#gutter > .q-checkbox'),
    gutterBtnX: kids('#gutter-btns > .q-btn'),
    gutterCS:
      getComputedStyle(document.querySelector('#gutter')).rowGap +
      ' / ' +
      getComputedStyle(document.querySelector('#gutter')).columnGap,
    gutterDisplay: getComputedStyle(document.querySelector('#gutter')).display,
    cb: rect('#gutter .q-checkbox'),
    cbInner: rect('#gutter .q-checkbox__inner'),
    cbGlyph: rect('#gutter .q-checkbox__svg'),
    cbLabel: rect('#gutter .q-checkbox__label'),
    btn: rect('#btn'),
    btnPad: pad('#btn'),
    btnMar: mar('#btn'),
    field: rect('#field'),
    fieldControl: rect('#field .q-field__control'),
    fieldLabel: rect('#field .q-field__label'),
    fieldNative: rect('#field .q-field__native'),
    fieldPad: pad('#field .q-field__control'),
    fieldNativePad: pad('#field .q-field__native'),
    fieldLabelCS: getComputedStyle(
      document.querySelector('#field .q-field__label')
    ).transform
  }
}

const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const out = {}
for (const [name, file] of [
  ['quasar', '/tmp/ref.html'],
  ['preset', '/tmp/preset.html']
]) {
  const p = await b.newPage({ viewport: { width: 900, height: 700 } })
  await p.goto(`file://${file}`, { waitUntil: 'load' })
  out[name] = await p.evaluate(PROBE)
  await p.close()
}
await b.close()

const keys = Object.keys(out.quasar)
for (const k of keys) {
  const a = JSON.stringify(out.quasar[k])
  const c = JSON.stringify(out.preset[k])
  console.log(
    `${a === c ? 'same ' : 'DIFF '} ${k.padEnd(16)} quasar=${a}  preset=${c}`
  )
}
