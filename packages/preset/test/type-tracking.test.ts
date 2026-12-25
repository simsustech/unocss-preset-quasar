import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  css = (await uno.generate('q-date', { preflights: true })).css
})

describe('display and headline tracking tokens', () => {
  it('declares headline tracking on the raster style only', () => {
    expect(css).toMatch(
      /body\.quasar-style-raster\s*\{[^}]*--q-headline-tracking:\s*0\.00735em/
    )
    expect(css.match(/--q-headline-tracking:/g)).toHaveLength(1)
  })

  it('reads the date header title tracking through the token with its fallback', () => {
    expect(css).toMatch(
      /\.q-date__header-title-label[^{]*\{[^}]*letter-spacing:\s*var\(--q-headline-tracking,\s*0\.00735em\)/
    )
  })

  it('emits a custom display tracking token when a style sets it', async () => {
    const raster = QuasarStyleEntries.find((entry) => entry.name === 'raster')!
    const custom = {
      ...raster,
      name: 'custom-type',
      tokens: {
        ...raster.tokens,
        typography: {
          ...raster.tokens.typography,
          displayTracking: '-0.015625em',
          headlineTracking: '-0.01em'
        }
      }
    }
    const uno = await createGenerator({
      presets: [QuasarPreset({ styles: [custom], rasterFonts: 'none' })]
    })
    const emitted = (await uno.generate('', { preflights: true })).css
    expect(emitted).toContain('--q-display-tracking: -0.015625em;')
    expect(emitted).toContain('--q-headline-tracking: -0.01em;')
  })
})
