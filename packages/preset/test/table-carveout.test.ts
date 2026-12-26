import { describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * BUG-064 (`square`) and BUG-083 (`flat`).
 *
 * `selector` is `.q-table`, but the element that carries the card styles is
 * `.q-table__container … .q-table__card .q-table--square` — it has no bare
 * `.q-table` class. So the old carve-out `.q-table.q-table--square` matched
 * nothing, and `.q-table--flat` (0,1,0) tied with `.q-table__card` (0,1,0) and
 * lost on emission order. Live on :3100, `.q-table__card` kept
 * `border-radius:4px` with `square=true` and its default `box-shadow` with
 * `flat=true`.
 *
 * The carve-out must name the element that actually carries the class, doubled
 * for specificity so it does not depend on intra-layer emission order.
 */
const cssFor = async (classes: string) => {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const { css } = await gen.generate(classes, { preflights: false })
  return css
}

describe('q-table square/flat carve-outs (BUG-064, BUG-083)', () => {
  it('square targets the card that actually carries the class', async () => {
    const css = await cssFor('q-table q-table--square')
    expect(css).toMatch(
      /\.q-table__card\.q-table--square[^{}]*\{[^}]*border-radius:\s*0/
    )
  })

  it('flat targets the card that actually carries the class', async () => {
    const css = await cssFor('q-table q-table--flat')
    expect(css).toMatch(
      /\.q-table__card\.q-table--flat[^{}]*\{[^}]*box-shadow:\s*none/
    )
  })

  it('the square carve-out outranks the base card rule by specificity', async () => {
    const css = await cssFor('q-table q-table--square')
    const base = /\.q-table__card(?![.\w-])[^{}]*\{[^}]*border-radius/.exec(css)
    const carve =
      /\.q-table__card\.q-table--square[^{}]*\{[^}]*border-radius:\s*0/.exec(
        css
      )
    expect(base, 'base card rule is emitted').not.toBeNull()
    expect(carve, 'doubled carve-out is emitted').not.toBeNull()
    // Two classes beat one whatever order the merged blocks land in: the
    // regenerated vocabulary moved the base rule after the carve-out and the
    // cascade still resolves to the carve-out.
    expect((carve![0].match(/\./g) ?? []).length).toBeGreaterThanOrEqual(2)
  })

  it('the flat carve-out outranks the base card rule by specificity', async () => {
    const css = await cssFor('q-table q-table--flat')
    const base = /\.q-table__card(?![.\w-])[^{}]*\{[^}]*box-shadow/.exec(css)
    const carve =
      /\.q-table__card\.q-table--flat[^{}]*\{[^}]*box-shadow:\s*none/.exec(css)
    expect(base, 'base card rule is emitted').not.toBeNull()
    expect(carve, 'doubled carve-out is emitted').not.toBeNull()
    expect((carve![0].match(/\./g) ?? []).length).toBeGreaterThanOrEqual(2)
  })
})
