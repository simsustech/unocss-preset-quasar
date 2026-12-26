import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries, rasterFonts: 'none' })]
  })
  css = (await uno.generate('', { preflights: true })).css
})

// Quasar applies these at runtime with no signal in the consuming source:
// QTable's grid mode stamps the col-* classes on every item, and QTabs puts
// `scroll--mobile` on the tab strip. Without a safelist entry UnoCSS emits no
// rule and the grid stacks / the tabs no longer scroll on mobile.
describe('runtime-only Quasar classes are safelisted', () => {
  for (const cls of [
    'col-xs-12',
    'col-sm-6',
    'col-md-4',
    'col-lg-3',
    'scroll--mobile'
  ]) {
    it(`emits .${cls} without a source mention`, () => {
      expect(css).toContain(`.${cls}{`)
    })
  }
})
