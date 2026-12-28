import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * Raster names Geist and Geist Mono in its type tokens. The app used to be
 * responsible for shipping those faces; that is how the showcase ended up with
 * a Geist token falling back to a system sans, and how a CDN-face build renders
 * the wrong typeface behind a proxy. The style now carries them.
 */
const md3 = QuasarStyleEntries.find((entry) => entry.name === 'md3')!
const raster = QuasarStyleEntries.find((entry) => entry.name === 'raster')!

async function cssFor(
  options: Record<string, unknown>,
  styles = [md3, raster]
) {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles, ...options })]
  })
  return (await gen.generate('q-btn')).css
}

describe('Raster ships its own typeface', () => {
  it('states a url() @font-face per voice by default, and no payload', async () => {
    const css = await cssFor({})
    expect(css).toContain(
      "font-family:'Geist';font-style:normal;font-weight:100 900"
    )
    expect(css).toContain("src:url('/fonts/geist-latin-wght.woff2')")
    expect(css).toContain("src:url('/fonts/geist-mono-latin-wght.woff2')")
    expect(css).not.toContain('data:font/woff2')
  })

  it('inlines the same two faces on request, and only on request', async () => {
    const css = await cssFor({ rasterFonts: 'inline' })
    const inlined = css.match(/data:font\/woff2;base64,/g) ?? []
    expect(inlined).toHaveLength(2)
    expect(css.length).toBeGreaterThan((await cssFor({})).length + 60_000)
  })

  it('honours rasterFontsBase and rasterFonts: none', async () => {
    expect(await cssFor({ rasterFontsBase: '/static/type' })).toContain(
      "src:url('/static/type/geist-latin-wght.woff2')"
    )
    const none = await cssFor({ rasterFonts: 'none' })
    expect(none).not.toContain('geist-latin-wght.woff2')
    expect(none).not.toMatch(/font-family:'Geist'/)
  })

  it('ships no Raster type output when the style is not listed', async () => {
    const css = await cssFor({}, [md3])
    expect(css).not.toContain('geist-latin-wght.woff2')
    expect(css).not.toContain('tabular-nums')
  })

  it('sets tabular figures on body when Raster is the single baseline style', async () => {
    const gen = await createGenerator({
      presets: [QuasarPreset({ style: raster, rasterFonts: 'none' })]
    })
    const css = (await gen.generate('q-btn')).css
    expect(css).toContain('body{font-variant-numeric:tabular-nums}')
    expect(css).not.toContain(
      'body.quasar-style-raster{font-variant-numeric:tabular-nums}'
    )
  })

  it('sets tabular figures inside the Raster scope, and claims nothing more', async () => {
    const css = await cssFor({})
    expect(css).toContain(
      'body.quasar-style-raster{font-variant-numeric:tabular-nums}'
    )
    // Geist's subset has no `zero`/`ss01` feature (measured), so the style must
    // not ask for one.
    expect(css).not.toContain('slashed-zero')
  })
})
