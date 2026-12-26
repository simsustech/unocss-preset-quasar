import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries, rasterFonts: 'none' })]
  })
  css = (await uno.generate('q-btn', { preflights: true })).css
})

const blocks = (selector: string): string[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors.split(',').some((part) => part.trim().endsWith(selector))
    )
    .map(([, , body]) => body)

describe('outlined button ring', () => {
  it('draws the ring on :before as longhands from the width and colour tokens', () => {
    const block = blocks('.q-btn--outline:before').join('\n')
    expect(block).toMatch(/border-style:\s*solid/)
    expect(block).toMatch(/border-width:\s*var\(--q-btn-outline-border-width\)/)
    expect(block).toMatch(/border-color:\s*var\(--q-btn-outline-border-color\)/)
  })

  it('keeps the element itself borderless, as Quasar does', () => {
    const block = blocks('.q-btn--outline').join('\n')
    expect(block).not.toMatch(/(^|;)\s*border\s*:/)
  })

  it('gives Raster the AA-clear outline role rather than outline-variant', async () => {
    // Raster alone: listed beside md3 an equal token is omitted from the style diff.
    const raster = QuasarStyleEntries.find((entry) => entry.name === 'raster')!
    const uno = await createGenerator({
      presets: [QuasarPreset({ styles: [raster], rasterFonts: 'none' })]
    })
    const rasterCss = (await uno.generate('q-btn', { preflights: true })).css
    expect(rasterCss).toMatch(
      /--q-btn-outline-border-color:\s*var\(--q-outline\)/
    )
    expect(rasterCss).toMatch(/--q-btn-outline-border-width:\s*1px/)
    expect(rasterCss).not.toMatch(
      /--q-btn-outline-border-color:[^;]*outline-variant/
    )
  })

  it('keeps the unstyled style borderless through the width token', () => {
    expect(css).toMatch(/--q-btn-outline-border-width:\s*0/)
    expect(css).not.toMatch(/--q-btn-outline-border:\s/)
    expect(css).not.toContain('var(--q-btn-outline-border)')
  })
})
