import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * A `<button>` does not inherit type from `body`: the UA's own `font: Arial` wins unless a rule
 * states the family, and `quasar.css`'s `button, input, … { font: inherit }` normalization is not
 * emitted by this preset. Measured on the Raster showcase: every `.q-btn` rendered in Arial while
 * every field beside it read Geist.
 */
async function buttonCss(styles = [QuasarStyleEntries[0]]) {
  const gen = await createGenerator({ presets: [QuasarPreset({ styles })] })
  return (await gen.generate('q-btn q-body')).css
}

describe('.q-btn states its font family', () => {
  it('reads the style token rather than the UA default', async () => {
    expect(await buttonCss()).toMatch(
      /\.q-btn\{[^}]*font-family:var\(--q-font-family\)/
    )
  })

  it('resolves to the style family for every built-in', async () => {
    for (const entry of QuasarStyleEntries) {
      const css = await buttonCss([entry])
      const expected = {
        md3: 'Roboto, sans-serif',
        md2: 'Roboto, sans-serif',
        raster: 'Geist, system-ui, sans-serif',
        unstyled: 'inherit'
      }[entry.name as 'md3' | 'md2' | 'raster' | 'unstyled']
      expect(css).toContain(`--q-font-family: ${expected}`)
    }
  })
})
