import type { ComponentRule } from '../../rules/types.js'

/**
 * Grid system — Wind4-style modernized.
 * - Row/column/flex containers as generator rules; .inline/.reverse
 *   companions ship on-demand via symbols.selector (no static preflight).
 * - col-N as single capture rule using --q-col-span variable.
 * - Responsive col-<bp>-N (sm/md/lg/xl) via single capture rule.
 * - Gutters as capture rules mapping size -> a negative/positive margin pair on
 *   `var(--spacing)`; the `-x`/`-y` axis classes are the same pair narrowed to
 *   one axis (never `gap`, which does nothing on a `display: block` container).
 */

const GUTTER_STEPS: Record<string, number> = {
  none: 0,
  xs: 1,
  sm: 2,
  md: 4,
  lg: 6,
  xl: 8
}

export const gridRules = [
  [
    /^row$/,
    function* (_: any, { symbols }: any) {
      yield {
        display: 'flex',
        'flex-direction': 'row',
        'flex-wrap': 'wrap'
        // No `flex: 1 1 auto` here: Quasar's flex addon is
        // `.row,.column,.flex { display: flex; flex-wrap: wrap }`, and the
        // extra growth made every row/column in a consumer fill its parent —
        // in petboarding it stretched the drawer's content column to the full
        // drawer height, padding out the top of the drawer. Growth belongs to
        // `.col`/`.col-grow`.
      }
      yield {
        [symbols.selector]: (sel: string) => `${sel}.inline`,
        display: 'inline-flex'
      }
      yield {
        [symbols.selector]: (sel: string) => `${sel}.reverse`,
        'flex-direction': 'row-reverse'
      }
    }
  ],
  [
    /^column$/,
    function* (_: any, { symbols }: any) {
      yield {
        display: 'flex',
        'flex-direction': 'column',
        'flex-wrap': 'wrap'
        // No `flex: 1 1 auto` here: Quasar's flex addon is
        // `.row,.column,.flex { display: flex; flex-wrap: wrap }`, and the
        // extra growth made every row/column in a consumer fill its parent —
        // in petboarding it stretched the drawer's content column to the full
        // drawer height, padding out the top of the drawer. Growth belongs to
        // `.col`/`.col-grow`.
      }
      yield {
        [symbols.selector]: (sel: string) => `${sel}.inline`,
        display: 'inline-flex'
      }
      yield {
        [symbols.selector]: (sel: string) => `${sel}.reverse`,
        'flex-direction': 'column-reverse'
      }
    }
  ],
  [
    /^flex$/,
    function* (_: any, { symbols }: any) {
      yield { display: 'flex' }
      yield {
        [symbols.selector]: (sel: string) => `${sel}.inline`,
        display: 'inline-flex'
      }
    }
  ],

  [
    /^col$/,
    function* () {
      // `flex-grow` as a longhand too: the reference states it separately and
      // the shorthand's value is not visible to a per-property comparison.
      yield { flex: '1 1 0%', 'flex-grow': 1, 'max-width': '100%' }
    }
  ],
  [
    /^col-auto$/,
    function* () {
      yield { flex: '0 0 auto', width: 'auto', 'max-width': '100%' }
    }
  ],
  [
    /^col-grow$/,
    function* () {
      yield { flex: '1 1 auto', 'flex-grow': 1, 'max-width': '100%' }
    }
  ],
  [
    /^col-shrink$/,
    function* () {
      yield { flex: '0 1 auto', 'max-width': '100%' }
    }
  ],

  // col-N -> --q-col-span variable (Wind4-style single capture)
  [
    /^col-(\d+)$/,
    function* ([, span]: string[]) {
      const n = Number(span)
      if (n < 1 || n > 12) return
      yield {
        '--q-col-span': span,
        flex: '0 0 calc(var(--q-col-span) / 12 * 100%)',
        'max-width': 'calc(var(--q-col-span) / 12 * 100%)'
      }
    }
  ],
  // col-<bp>-N responsive (relies on UnoCSS sm:/md: variants for wrapping; base value here)
  // `xs` belongs to the family: Quasar's grid documents and styles it exactly
  // like the other four breakpoints (dist: `.col-xs-6 { flex: 0 0 auto }` + the
  // row-scoped width), and it was the one breakpoint with no matcher at all.
  [
    /^col-(xs|sm|md|lg|xl)-(\d+|auto|grow|shrink)$/,
    function* ([, , span]: string[]) {
      if (span === 'auto')
        yield { flex: '0 0 auto', width: 'auto', 'max-width': '100%' }
      else if (span === 'grow') yield { flex: '1 1 auto', 'max-width': '100%' }
      else if (span === 'shrink')
        yield { flex: '0 1 auto', 'max-width': '100%' }
      else {
        const n = Number(span)
        if (n < 1 || n > 12) return
        yield {
          '--q-col-span': span,
          flex: '0 0 calc(var(--q-col-span) / 12 * 100%)',
          'max-width': 'calc(var(--q-col-span) / 12 * 100%)'
        }
      }
    }
  ],
  // AUD-003: the standalone `row-reverse` / `column-reverse` matchers are gone.
  // Quasar's grammar is the *combined* class — `.row.reverse` — which the `row`
  // and `column` rules already emit as `${sel}.reverse`; the standalone form
  // existed only because the port read Quasar's flex addon as a utility list.
  // Bare breakpoint columns (`col-xs` … `col-xl`) grow to fill the line, like
  // `col`. dist states `flex: 10000 1 0%` for each of them plus the row-scoped
  // reset (`.row > .col-xs { width: auto; min-width: 0; max-width: 100% }`); this
  // preset's single-class form carries the same intent as its `col` rule above,
  // so `col` and `col-<bp>` stay one behaviour.
  [
    /^col-(xs|sm|md|lg|xl)$/,
    function* () {
      yield { flex: '1 1 0%', 'flex-grow': 1, 'max-width': '100%' }
    }
  ],
  // Offsets: Quasar only applies them inside a row — dist has no bare
  // `.offset-2`, only `.row > .offset-2 { margin-left: 16.6667% }` — so the rule
  // emits that qualified selector. Steps mirror `.col-<bp>-N`'s 12 columns.
  [
    /^offset-(?:(\d+)|(xs|sm|md|lg|xl)-(\d+))$/,
    function* ([, bare, , spanned]: string[], { symbols }: any) {
      const n = Number(bare ?? spanned)
      if (!Number.isInteger(n) || n < 0 || n > 12) return
      yield {
        [symbols.selector]: (sel: string) => `.row > ${sel}`,
        'margin-left': `${Number(((n / 12) * 100).toFixed(4))}%`
      }
    }
  ],

  [
    /^wrap$/,
    function* () {
      yield { 'flex-wrap': 'wrap' }
    }
  ],
  [
    /^no-wrap$/,
    function* () {
      yield { 'flex-wrap': 'nowrap' }
    }
  ],
  [
    /^reverse-wrap$/,
    function* () {
      yield { 'flex-wrap': 'wrap-reverse' }
    }
  ],

  [
    /^flex-center$/,
    function* () {
      yield { 'justify-content': 'center', 'align-items': 'center' }
    }
  ],

  // gutters: single capture -> wind4 spacing steps, as the reference emits them
  [
    /^q-(col-)?gutter-([a-z]+)$/,
    function* ([, col, size]: string[], { symbols }: any) {
      // Quasar's gutter is a negative margin on the container pair with a
      // positive margin on every child — one mechanism that works on BOTH a
      // flex row and a `display: block` container. `gap` is not a substitute:
      // it does nothing on block, which is how Quasar's own docs examples
      // (`<div class="q-pa-md q-gutter-sm">`) stacked flush (measured y=18,18,18
      // where quasar.css puts 16,85,154). Emitted as logical properties, so the
      // RTL sheet needs no second rule.
      // `none` states a literal `0` rather than `calc(var(--spacing) * -0)`,
      // and the negative form is folded into one `calc` (a
      // `calc(-1 * calc(…))` is the same length in every browser but reads as
      // two nested calcs, which is what the modernization note asked to drop).
      const n = GUTTER_STEPS[size] ?? 0
      const positive = n === 0 ? '0' : `calc(var(--spacing) * ${n})`
      const negative = n === 0 ? '0' : `calc(var(--spacing) * -${n})`
      yield {
        'margin-block-start': negative,
        'margin-inline-start': negative
      }
      yield {
        [symbols.selector]: (selector: string) => `${selector} > *`,
        [col ? 'padding-block-start' : 'margin-block-start']: positive,
        [col ? 'padding-inline-start' : 'margin-inline-start']: positive
      }
    }
  ],
  // The axis classes are the same pair, restricted to one axis. `gap` is not a
  // substitute here either: quasar.css states `margin-left`/`margin-top` on the
  // container and the positive counterpart on the children, and `column-gap`
  // on a `display: block` container produced none of that spacing (measured
  // 16, 36, 56 where quasar.css puts 32, 68, 104). Same step table, same
  // logical properties, same `col` -> `padding` split.
  [
    /^q-(col-)?gutter-x-([a-z]+)$/,
    function* ([, col, size]: string[], { symbols }: any) {
      const n = GUTTER_STEPS[size] ?? 0
      const positive = n === 0 ? '0' : `calc(var(--spacing) * ${n})`
      const negative = n === 0 ? '0' : `calc(var(--spacing) * -${n})`
      yield { 'margin-inline-start': negative }
      yield {
        [symbols.selector]: (selector: string) => `${selector} > *`,
        [col ? 'padding-inline-start' : 'margin-inline-start']: positive
      }
    }
  ],
  [
    /^q-(col-)?gutter-y-([a-z]+)$/,
    function* ([, col, size]: string[], { symbols }: any) {
      const n = GUTTER_STEPS[size] ?? 0
      const positive = n === 0 ? '0' : `calc(var(--spacing) * ${n})`
      const negative = n === 0 ? '0' : `calc(var(--spacing) * -${n})`
      yield { 'margin-block-start': negative }
      yield {
        [symbols.selector]: (selector: string) => `${selector} > *`,
        [col ? 'padding-block-start' : 'margin-block-start']: positive
      }
    }
  ],

  [
    /^order-first$/,
    function* () {
      yield { order: '-1' }
    }
  ],
  [
    /^order-last$/,
    function* () {
      yield { order: '9999' }
    }
  ],
  [
    /^order-none$/,
    function* () {
      yield { order: '0' }
    }
  ],
  [
    /^shrink$/,
    () => ({
      'flex-shrink': 1
    })
  ]
  // SAFETY: generator matchers yield valid CSSObjects at runtime, but TS
  // cannot verify symbols.selector computed keys statically, so the array
  // is asserted to ComponentRule[] (same pattern as components/btn/rules.ts).
] as unknown as ComponentRule[]
