import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * A layout section's ink when the caller names a fill.
 *
 * `.q-layout__section--marginal` defaults to a surface container, so its ink is the scheme's
 * on-surface. A caller that names a *brand* fill (`bg-purple`, `bg-primary`) needs the reference's
 * white instead — measured on the gallery: dark ink on `bg-purple` was 2.72:1 against 6.3:1 in
 * quasar.css.
 *
 * But the component library paints a dialog's header with a *light* theme tint,
 * `bg-$light-surface-container-high`, and that is a surface: white ink on it is invisible. Measured
 * in SlimFact's "Wijzigen Bedrijf" dialog: header #e7e8eb carrying #fff, so the title read as a faint
 * smear. The white rule therefore skips the `bg-$` theme tier, which is the only family of fill
 * classes that names a surface instead of a colour.
 *
 * `q-layout` has to be in the content: the marginal rules are emitted for that class, so a sheet
 * generated for the utilities alone carries none of them.
 */
const CONTENT =
  'q-layout q-header bg-purple bg-primary bg-$light-surface-container-high'

async function marginalRules(): Promise<[string, string][]> {
  const generator = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const generated = await generator.generate(CONTENT, { preflights: true })
  return [...generated.css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => [
    match[1].trim(),
    match[2].replace(/\s+/g, '')
  ])
}

describe('layout section ink', () => {
  it('gives a named brand fill white ink', async () => {
    const rules = await marginalRules()
    const rule = rules.find(([selector]) =>
      selector.includes("__section--marginal[class*='bg-']")
    )
    expect(rule, 'the marginal fill rule is emitted').toBeTruthy()
    expect(rule?.[1]).toContain('color:#fff')
  })

  it('skips the bg-$ theme tier, whose fills are surfaces', async () => {
    const rules = await marginalRules()
    const rule = rules.find(([selector]) =>
      selector.includes("__section--marginal[class*='bg-']")
    )
    expect(rule?.[0]).toContain(":not([class*='bg-$'])")
  })
})
