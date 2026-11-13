// Three hypotheses, measured against quasar.css for the same markup.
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
const MARKUP = `
<div class="q-pa-md"><div class="q-gutter-sm" id="g">
  <div class="q-checkbox"><div class="q-checkbox__inner q-checkbox__inner--truthy"><svg class="q-checkbox__svg" viewBox="0 0 18 18"><path d="M2 6l5 5 9-9" stroke="currentColor" fill="none" stroke-width="2"/></svg></div><div class="q-checkbox__label">Teal</div></div>
  <div class="q-checkbox"><div class="q-checkbox__inner"></div><div class="q-checkbox__label">Orange</div></div>
  <div class="q-checkbox"><div class="q-checkbox__inner"></div><div class="q-checkbox__label">Red</div></div>
</div></div>`

const run = async (css, tag) => {
  const b = await chromium.launch({
    args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
  })
  const p = await b.newPage({ viewport: { width: 700, height: 400 } })
  await p.setContent(
    `<style>${css}</style><style>body{margin:0}</style>${MARKUP}`,
    { waitUntil: 'load' }
  )
  await p.waitForTimeout(120)
  const r = await p.evaluate(() => {
    const g = document.querySelector('#g')
    const gs = getComputedStyle(g)
    const kids = Array.from(g.children).map((e) => {
      const b = e.getBoundingClientRect()
      const s = getComputedStyle(e)
      return {
        y: Math.round(b.y),
        h: Math.round(b.height),
        mt: s.marginTop,
        ml: s.marginLeft
      }
    })
    const inner = g.querySelector('.q-checkbox__inner')
    const ic = g.querySelector('.q-icon') ?? g.querySelector('.q-checkbox__svg')
    const iconEl = g.querySelector('.q-checkbox__svg')
    const ics = iconEl ? getComputedStyle(iconEl) : null
    return {
      containerDisplay: gs.display,
      containerGap: gs.rowGap + '/' + gs.columnGap,
      containerMargin: gs.marginTop + ' ' + gs.marginLeft,
      kids,
      innerBox: [
        Math.round(inner.getBoundingClientRect().width),
        Math.round(inner.getBoundingClientRect().height)
      ],
      innerFont: getComputedStyle(inner).fontSize,
      svgLineHeight: ics ? ics.lineHeight : null,
      svgBox: iconEl
        ? [
            Math.round(iconEl.getBoundingClientRect().width),
            Math.round(iconEl.getBoundingClientRect().height)
          ]
        : null
    }
  })
  await b.close()
  return { tag, ...r }
}

const q = await run(QUASAR, 'quasar')
const p = await run(PRESET, 'preset')
console.log(JSON.stringify({ quasar: q, preset: p }, null, 1))
