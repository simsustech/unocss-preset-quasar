// Is the 4px line-height a Raster problem or a preset-wide one? Compare styles.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import * as P from './packages/preset/dist/index.js'
import * as S from './packages/preset/dist/styles/index.js'
import { createGenerator } from 'unocss'
import { readFileSync } from 'node:fs'

const MARKUP = `<div class="q-pa-md"><button class="q-btn q-btn--standard q-btn--rectangle" id="b"><span class="q-btn__content"><i class="q-icon" id="i" aria-hidden="true">map</i><span>Label</span></span></button></div>`

for (const style of [S.MaterialDesign3, S.Raster]) {
  const gen = await createGenerator({
    presets: [P.QuasarPreset({ styles: [style], sourceColor: '#00696d' })]
  })
  const css = (
    await gen.generate('q-icon q-btn q-btn__content q-pa-md', {
      preflights: true
    })
  ).css
  const b = await chromium.launch({
    args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
  })
  const p = await b.newPage({ viewport: { width: 700, height: 200 } })
  await p.setContent(`<style>${css}</style>${MARKUP}`, { waitUntil: 'load' })
  await p.waitForTimeout(100)
  const r = await p.evaluate(() => {
    const i = document.querySelector('#i')
    const c = document.querySelector('.q-btn__content')
    const s = getComputedStyle(i),
      cs = getComputedStyle(c)
    return {
      iconLineHeight: s.lineHeight,
      iconFont: s.fontSize,
      iconBox: [
        Math.round(i.getBoundingClientRect().width),
        Math.round(i.getBoundingClientRect().height)
      ],
      contentGap: cs.gap,
      contentHeight: Math.round(c.getBoundingClientRect().height),
      btnHeight: Math.round(
        document.querySelector('#b').getBoundingClientRect().height
      )
    }
  })
  await b.close()
  console.log(style.name.padEnd(10), JSON.stringify(r))
}

// and Quasar's own CSS, as the reference
const Q = readFileSync(
  'packages/preset/node_modules/quasar/dist/quasar.css',
  'utf8'
)
const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const p = await b.newPage({ viewport: { width: 700, height: 200 } })
await p.setContent(`<style>${Q}</style>${MARKUP}`, { waitUntil: 'load' })
await p.waitForTimeout(100)
console.log(
  'quasar    ',
  JSON.stringify(
    await p.evaluate(() => {
      const i = document.querySelector('#i'),
        c = document.querySelector('.q-btn__content')
      const s = getComputedStyle(i),
        cs = getComputedStyle(c)
      return {
        iconLineHeight: s.lineHeight,
        iconFont: s.fontSize,
        iconBox: [
          Math.round(i.getBoundingClientRect().width),
          Math.round(i.getBoundingClientRect().height)
        ],
        contentGap: cs.gap,
        contentHeight: Math.round(c.getBoundingClientRect().height),
        btnHeight: Math.round(
          document.querySelector('#b').getBoundingClientRect().height
        )
      }
    })
  )
)
await b.close()
