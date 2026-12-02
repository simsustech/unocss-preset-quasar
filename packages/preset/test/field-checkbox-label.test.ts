import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * A labelled field whose control is a checkbox, not the label floating over it.
 *
 * Measured in a consuming app (SlimFact's quotation line editor, 1440x900): the field is two of
 * the row's twenty-four columns, so 88px wide, and "Prices incl. VAT" needs 110px. Quasar's label
 * is absolutely positioned and the checkbox is centred in the same box, so the label was
 * ellipsised to "Prices incl…" and the box was drawn through its second line — the 21px of
 * overlap in the bug report (`Screenshot_20261130_210101.png`).
 *
 * The fix stacks them: the label takes its own lines in flow, the control grows under it, and the
 * padding on the checkbox's row absorbs the `-1em` margin the shipped checkout line editor sets
 * inline (a margin override would need `!important` against the consumer's own style).
 *
 * Verified in the app after the rule landed: label 2 lines and unclipped, checkbox top == label
 * bottom (gap 0) at 1440x900 and at 390px, field 56 -> 83px.
 */

async function cssFor(tokens: string): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  return (await gen.generate(tokens, { preflights: false })).css
}

/** Every `[selector, declarations]` pair in the sheet. */
function blocks(css: string): [string, string][] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [
    m[1].trim(),
    m[2].replace(/\s+/g, '')
  ])
}

/** The declaration block declaring exactly `needle` as one of its selectors. */
function block(css: string, needle: string): string {
  const hit = blocks(css).find(([selector]) =>
    selector.split(',').some((one) => one.trim() === needle)
  )
  return hit ? hit[1] : ''
}

const FIELD = '.q-field:has(.q-field__label):has(.q-checkbox)'

describe('a labelled field holding a checkbox stacks instead of floating', () => {
  it('puts the label in flow, so it can take two lines instead of being ellipsised', async () => {
    const css = await cssFor('q-field q-checkbox')
    const label = block(css, `${FIELD} .q-field__label`)

    expect(label, 'the label rule must be stated').toBeTruthy()
    expect(label, 'an absolute label cannot reserve its own lines').toContain(
      'position:static'
    )
    expect(label, 'Quasar floats it with a transform').toContain(
      'transform:none'
    )
    expect(label, 'ellipsis is the clipping we are removing').toContain(
      'white-space:normal'
    )
    expect(label).toContain('overflow:visible')
  })

  it('lets the control grow under the label instead of holding a fixed height', async () => {
    const css = await cssFor('q-field q-checkbox')
    const control = block(css, `${FIELD} .q-field__control`)

    expect(control).toBeTruthy()
    expect(control, 'a fixed height clips a two-line label').toContain(
      'height:auto'
    )
    expect(control).toContain(
      'min-height:var(--q-field-checkbox-control-min-height)'
    )
  })

  it('stacks the control container, so the box cannot sit beside the label', async () => {
    const css = await cssFor('q-field q-checkbox')
    const container = block(css, `${FIELD} .q-field__control-container`)

    expect(container).toBeTruthy()
    expect(container).toContain('flex-direction:column')
  })

  it('reserves the room a negative margin eats, on the row rather than the box', async () => {
    const css = await cssFor('q-field q-checkbox')
    const row = block(css, `${FIELD} .q-field__control-container > .row`)

    expect(row, 'the reserve must be stated').toBeTruthy()
    expect(row).toContain(
      'padding-top:var(--q-field-checkbox-control-padding-top)'
    )
    expect(
      row,
      'a margin override would need !important against the consumer inline style'
    ).not.toContain('margin')
  })

  it('zeroes the box margins, as quasar.css does, without touching a consumer inline margin', async () => {
    const css = await cssFor('q-field q-checkbox')
    const box = block(css, `${FIELD} .q-checkbox`)

    expect(
      box,
      'the rule must be stated for parity with quasar.css'
    ).toBeTruthy()
    // `!important`, because the consumer's line editor sets `margin: -1em` inline and an
    // inline declaration beats a plain rule: measured, the box kept -14px and overflowed
    // its field by 14px with the rule stated without it.
    expect(box, 'quasar.css sets these to 0').toContain(
      'margin-top:0!important'
    )
    expect(box).toContain('margin-bottom:0!important')
  })

  it('leaves an unlabelled or label-free checkbox field alone', async () => {
    const css = await cssFor('q-field q-checkbox')
    const unprefixed = blocks(css).filter(
      ([selector]) =>
        selector.includes('.q-checkbox') &&
        !selector.includes(':has(.q-field__label)')
    )
    expect(
      unprefixed.some(([, decls]) => decls.includes('flex-direction:column')),
      'a field with no label must keep its own layout'
    ).toBe(false)
  })

  it.each(['md3', 'md2', 'raster', 'unstyled'] as const)(
    'carries both tokens in the %s style, as values CSS accepts',
    async (name) => {
      const style = QuasarStyleEntries.find((entry) => entry.name === name)
      const component = (
        style?.tokens as { component?: Record<string, unknown> }
      )?.component

      // A token is interpolated into a declaration, so an invalid value is silently
      // discarded: `min-height: auto` measured as 0 and the checkbox overflowed its
      // field by 14px in a consumer.
      expect(component?.fieldCheckboxControlMinHeight, name).toMatch(
        /^\d+(px|rem|em)$/
      )
      expect(component?.fieldCheckboxControlPaddingTop, name).toMatch(
        /^\d+(px|rem|em)$/
      )
    }
  )
})
