import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries, rasterFonts: 'none' })]
  })
  css = (await uno.generate('q-file q-uploader', { preflights: false })).css
})

const blocks = (selector: string): string[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors.split(',').some((part) => part.trim().endsWith(selector))
    )
    .map(([, , body]) => body)

// The reference bundle folded `outline: 1px dashed currentColor` into a malformed
// `outline-color: color-mix(...)`; without width and style the ring never renders.
describe('file and uploader drag-over ring', () => {
  for (const selector of ['.q-file__dnd', '.q-uploader__dnd']) {
    it(`states width and dashed style on ${selector}`, () => {
      const block = blocks(selector).join('\n')
      expect(block).toMatch(/outline-width:\s*1px/)
      expect(block).toMatch(/outline-style:\s*dashed/)
      expect(block).toMatch(/outline-offset:\s*-4px/)
    })
  }
})
