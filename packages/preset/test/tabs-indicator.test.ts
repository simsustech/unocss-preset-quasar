// The tab indicator per style: md3's pill must not leak into md2.
//
// `src/components/tabs/rules.ts` emits md3's indicator — a 32px pill in
// secondary-container, inset from the tab's edges — and the reference states it on
// `.q-tab__indicator` itself, so the row is emitted unscoped (the parity gate
// compares those declarations against that selector; moving them into a
// `body.quasar-style-md3` block would report every one of them `absent`).
//
// The consequence was that md2 inherited the pill: a 32px pill in md2 instead of
// Quasar's 2px bar (`QTabs.spec.ts` md2 case: indicator height 30px off, and its
// `currentColor` fill replaced by secondary-container). The md2 row below wins the
// geometry back on the style's own body class, at a higher specificity than the
// unscoped pill, and states Quasar's bar: 2px tall, the tab's full width, in the
// tab's text colour.
//
// md3 is untouched by that row — asserted here, because "fix md2" must not move
// md3's pill or the vertical rail's 2px-wide indicator.
import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

async function cssFor(tokens: string): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const r = await gen.generate(tokens, { preflights: false })
  return r.css
}

/** The declaration block declaring exactly `needle` as one of its selectors. */
function block(css: string, needle: string): string {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [
    m[1].trim(),
    m[2]
  ])
  const exact = blocks.find(([selector]) =>
    (selector as string).split(',').some((one) => one.trim() === needle)
  )
  return exact ? (exact[1] as string).replace(/\s+/g, '') : ''
}

const MD2_INDICATOR =
  'body.quasar-style-md2 .q-tabs--horizontal .q-tab__indicator'
const MD2_TAB = 'body.quasar-style-md2 .q-tabs--horizontal .q-tab'

describe('md2 tab indicator', () => {
  it('states Quasar’s bar on the md2 style scope', async () => {
    const css = await cssFor('q-tabs q-tab')
    const bar = block(css, MD2_INDICATOR)
    expect(bar, `${MD2_INDICATOR} must be emitted`).toBeTruthy()
    expect(bar).toContain('height:2px')
    expect(bar).toContain('left:0')
    expect(bar).toContain('right:0')
    expect(bar).toContain('bottom:0')
    expect(bar, 'the bar carries no pill geometry').toContain('border-radius:0')
    expect(bar, 'Quasar fills the bar with the tab colour').toContain(
      'background-color:currentColor'
    )
  })

  it('positions the tab, so the bar spans the tab and not the row of tabs', async () => {
    // The preset makes `.q-tab` a flex container, so its absolutely positioned
    // children fall back to `.q-tabs`, and `left: 0; right: 0` spanned every tab.
    const css = await cssFor('q-tabs q-tab')
    expect(block(css, MD2_TAB)).toContain('position:relative')
  })

  it('outranks the unscoped md3 pill row', async () => {
    const css = await cssFor('q-tabs q-tab')
    expect(
      block(css, MD2_INDICATOR),
      `${MD2_INDICATOR} must be emitted`
    ).toBeTruthy()
    const classes = (selector: string) => (selector.match(/\./g) ?? []).length
    // `.q-tab__indicator` is (0,1,0); the md2 row adds the style class and the
    // horizontal class, so it wins without `!important`.
    expect(classes(MD2_INDICATOR)).toBeGreaterThan(classes('.q-tab__indicator'))
    expect(block(css, MD2_INDICATOR)).not.toContain('!important')
  })

  it('is scoped to horizontal tabs, leaving the vertical rail alone', async () => {
    const css = await cssFor('q-tabs q-tab')
    const vertical = block(css, '.q-tabs--vertical .q-tab__indicator')
    expect(vertical, 'the vertical indicator is untouched').toContain(
      'height:unset'
    )
    expect(vertical).toContain('width:2px')
    expect(
      css.includes(`body.quasar-style-md2 .q-tabs--vertical`),
      'md2 states nothing for the vertical rail'
    ).toBe(false)
  })
})

describe('md3 tab indicator', () => {
  it('keeps the pill, unchanged, on the unscoped indicator row', async () => {
    const css = await cssFor('q-tabs q-tab')
    const pill = block(css, '.q-tab__indicator')
    expect(pill).toContain('height:32px')
    expect(pill).toContain('border-radius:var(--radius-2xl)')
    expect(pill).toContain('background-color:color-mix')
    expect(pill).toContain('left:var(--q-space-sm)')
  })

  it('emits no md3-scoped duplicate of the pill', async () => {
    const css = await cssFor('q-tabs q-tab')
    expect(css).not.toContain('quasar-style-md3 .q-tab__indicator')
  })
})
