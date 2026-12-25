import type { ComponentRule } from '../../rules/types.js'

/**
 * Helper utilities — ported from core/helpers.unocss.ts.
 *
 * Miscellaneous utilities: rounded borders, transitions, glossy effect,
 * placeholders, body mixins, input spinners, and links.
 */

/** CSS value — strings or unitless numbers */
type CSSValue = string | number

/** Single rule entry helper — keeps tuple type [RegExp, matcher] */
function rule(
  regex: RegExp,
  matcher: () => Record<string, CSSValue>
): ComponentRule {
  return [regex, matcher]
}

/**
 * Residue no family owned yet (AUD-008, AUD-015, AUD-023): every declaration is
 * verbatim from `quasar/dist/quasar.css`, and none of these names is provided by
 * wind4 (measured, not assumed), so they have to come from this sheet.
 */
const residueRules: ComponentRule[] = [
  rule(/^z-fab$/, () => ({ 'z-index': 990 })),
  [
    /^hide-scrollbar$/,
    function* (_, { symbols }) {
      yield { 'scrollbar-width': 'none' }
      yield {
        [symbols.selector]: (sel: string) => `${sel}::-webkit-scrollbar`,
        width: '0',
        height: '0',
        display: 'none'
      }
    }
  ],
  [
    /^scroll--mobile$/,
    function* (_, { symbols }) {
      // dist scopes it to the mobile platform hint, not to the class alone.
      yield {
        [symbols.selector]: (sel: string) => `body.mobile ${sel}`,
        overflow: 'auto'
      }
    }
  ],
  [
    /^responsive$/,
    function* (_, { symbols }) {
      // dist: `img.responsive { max-width: 100%; height: auto }`
      yield {
        [symbols.selector]: (sel: string) => `img${sel}`,
        'max-width': '100%',
        height: 'auto'
      }
    }
  ],
  [
    /^q-safe-area-padding$/,
    function* (_, { symbols }) {
      // The class sits on the body and (re)defines the insets the dialog and
      // layout padding rules consume (AUD-015).
      yield {
        [symbols.selector]: (sel: string) => `body${sel}`,
        '--q-safe-area-inset-top':
          'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))',
        '--q-safe-area-inset-bottom':
          'var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))'
      }
    }
  ],
  ...(['inset-shadow', 'inset-shadow-down'] as const).map(
    (cls): ComponentRule => [
      new RegExp(`^${cls}$`),
      function* (_, { symbols }) {
        const geometry =
          cls === 'inset-shadow' ? '0 7px 9px -7px' : '0 -7px 9px -7px'
        yield { 'box-shadow': `${geometry} var(--q-shadow-inset) inset` }
        yield {
          [symbols.selector]: (sel: string) => `.body--dark ${sel}`,
          'box-shadow': `${geometry} var(--q-dark-shadow-inset) inset`
        }
      }
    ]
  ),
  ...(['internal', 'invisible'] as const).map((variant): ComponentRule => [
    new RegExp(`^q-morph--${variant}$`),
    () => ({
      opacity: '0 !important',
      'pointer-events': 'none !important',
      position: 'fixed !important',
      right: '200vw !important',
      bottom: '200vh !important'
    })
  ])
]

export const helpersRules: ComponentRule[] = [
  ...residueRules,
  // --- Border radius ---
  rule(/^rounded-borders$/, () => ({ 'border-radius': '4px' })),
  rule(/^border-radius-inherit$/, () => ({ 'border-radius': 'inherit' })),

  // --- Transitions ---
  rule(/^no-transition$/, () => ({ transition: 'none' })),
  rule(/^transition-0$/, () => ({ transition: '0s' })),

  // --- Glossy effect ---
  rule(/^glossy$/, () => ({
    'background-image':
      'linear-gradient(to bottom, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0) 50%, rgba(0, 0, 0, 0.12) 51%, rgba(0, 0, 0, 0.04)) !important'
  })),

  // Placeholder restore lives in components/field/rules.ts, keyed on the
  // q-field base: no extractor/safelist entry generates a literal
  // `q-placeholder::placeholder` candidate, so a matcher here never fired.

  // --- Body mixins ---
  rule(/^q-body--fullscreen-mixin$/, () => ({
    position: 'fixed',
    inset: 0
  })),
  rule(/^q-body--prevent-scroll$/, () => ({
    position: 'fixed',
    inset: 0
  })),
  rule(/^q-body--force-scrollbar-x$/, () => ({ 'overflow-x': 'scroll' })),
  rule(/^q-body--force-scrollbar-y$/, () => ({ 'overflow-y': 'scroll' })),

  // Quasar 2.31's scroll lock writes `q-document--*` on <html>; the older
  // `q-body--*` mixins above are kept for runtimes that still emit them, since
  // the class name is chosen by Quasar's JavaScript, not by this sheet.
  // Declarations mirror quasar/dist/quasar.css verbatim.
  rule(/^q-document--prevent-scroll$/, () => ({
    'overscroll-behavior': 'none !important'
  })),
  rule(/^q-document--clip-scroll$/, () => ({
    overflow: 'hidden !important'
  })),
  rule(/^q-document--reserve-scrollbar$/, () => ({
    'scrollbar-gutter': 'stable !important'
  })),
  [
    /^q-document--pin-body$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield { 'min-height': '100%' }
      yield {
        [symbols.selector]: (sel: string) => `${sel} body`,
        position: 'fixed !important'
      }
    }
  ],

  // --- Input spinner ---
  rule(/^q-no-input-spinner::-webkit-outer-spin-button$/, () => ({
    margin: 0,
    '-webkit-appearance': 'none'
  })),
  rule(/^q-no-input-spinner::-webkit-inner-spin-button$/, () => ({
    margin: 0,
    '-webkit-appearance': 'none'
  })),
  rule(/^q-no-input-spinner$/, () => ({
    '-moz-appearance': 'textfield'
  })),

  // --- Electron drag handles ---
  // Reference scopes these to `body.electron`: the frameless-window drag region
  // is the element's own `-webkit-app-region`, and any interactive child opts
  // back out so it stays clickable.
  [
    /^q-electron-drag$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `body.electron ${sel}`,
        '-webkit-user-select': 'none',
        '-webkit-app-region': 'drag'
      }
      yield {
        [symbols.selector]: (sel: string) => `body.electron ${sel} .q-btn-item`,
        '-webkit-app-region': 'no-drag'
      }
    }
  ],
  [
    /^q-electron-drag--exception$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `body.electron ${sel}`,
        '-webkit-app-region': 'no-drag'
      }
    }
  ],

  // --- Link ---
  // Reference `.q-link { outline-style: var(--un-outline-style, var(--q-outline-style)); outline-width: 0px;
  // text-decoration: none }` — the longhands, not the `outline` shorthand, so the
  // reset lines up with every other focusable surface.
  //
  // Plus the colour, which the reference leaves to the consumer (its reset states
  // `a { color: inherit }`, so a bare anchor falls through to the browser's blue
  // `rgb(0, 0, 238)`). Colour is the link affordance in this design system, so the
  // class carries it: `--q-primary` is the interactive role and already flips per
  // scheme (6.5:1 in light, 10:1 on the dark surface), which is why one
  // declaration covers both — no `.body--dark` twin needed. Measured on six
  // petboarding content links (2026-10-06: `/information`, `/availability`,
  // `/account/{pets,bookings,daycare,contactpeople}`) that each hand-paired
  // `text-$light-primary dark:text-$dark-primary` to work around it.
  //
  // The colour is scoped to real links: Quasar reuses `q-link` on clickable
  // `q-item`s (`QItem.js`: `isClickable` -> `q-item--clickable q-link`) and on
  // breadcrumb elements (`QBreadcrumbsEl.js`), neither of which is a link. Left
  // unscoped, every drawer, dashboard and menu row drew primary where the list
  // spec wants `on-surface` (`ListTokens.ItemLabelTextColor`; Quasar's own
  // `.q-link` carries no colour) and non-last breadcrumbs lost their role too.
  // Those surfaces keep their own colours: `.q-item` inherits and
  // `.q-item--active` states primary.
  [
    /^q-link$/,
    function* (_, { symbols }) {
      yield {
        [symbols.selector]: (selector) => selector,
        'outline-style': 'var(--un-outline-style, var(--q-outline-style))',
        'outline-width': '0px',
        'text-decoration': 'none'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}:not(.q-item):not(.q-breadcrumbs__el)`,
        color: 'var(--q-primary)'
      }
    }
  ],
  // AUD-014 repair: `:focus-visible` cannot be part of a candidate either — the
  // matcher is on the bare token the class line produces, and the state rides in
  // the emitted selector. dist states the underline there
  // (`.q-link--focusable:focus-visible { text-decoration: underline dashed
  // currentColor 1px }`); the `outline: auto` is the reference's own reset and
  // stays, so neither sheet loses a declaration.
  [
    /^q-link--focusable$/,
    function* (_, { symbols }) {
      yield {
        [symbols.selector]: (sel: string) => `${sel}:focus-visible`,
        outline: 'auto',
        'text-decoration': 'underline dashed currentColor 1px',
        '-webkit-text-decoration': 'underline dashed currentColor 1px'
      }
    }
  ],

  // --- Focus helpers ---
  //
  // Reference shape (transcribed from `specs/reference/raw/reference-bundle.css.txt`):
  // the *geometry* of the helper is desktop-scoped (`body.desktop .q-focus-helper`),
  // while the bare class only resets the outline through the wind4 longhands. The
  // preset previously emitted the geometry unconditionally, so the reference's
  // `body.desktop …` selectors were missing and the bare `.q-focus-helper` was
  // missing `outline-style`/`outline-width`.
  //
  // `background: transparent` is kept on the bare class as an extra: it is not in
  // the reference, but without it the spans paint `currentColor` over their full
  // 100%x100% box (stray pills in toolbars). Extras are not part of the gate's
  // contract and this one is load-bearing for rendering.
  [
    /^q-focus-helper$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `${sel}`,
        'outline-style': 'var(--un-outline-style, var(--q-outline-style))',
        'outline-width': '0px',
        background: 'transparent'
      }
      yield {
        [symbols.selector]: (sel: string) => `body.desktop ${sel}`,
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        'pointer-events': 'none',
        'border-radius': 'inherit',
        opacity: 0,
        transition:
          'background-color 0.3s cubic-bezier(0.25, 0.8, 0.5, 1), opacity 0.4s cubic-bezier(0.25, 0.8, 0.5, 1)'
      }
      yield {
        [symbols.selector]: (sel: string) => `body.desktop ${sel}--round`,
        'border-radius': '50%'
      }
      yield {
        [symbols.selector]: (sel: string) => `body.desktop ${sel}--rounded`,
        // quasar: this value is Quasar's own, not a forked token
        'border-radius': '4px'
      }
      // Hover ring: NOT `opacity: 0.15` alone — with no :before/:after overlay
      // the helper paints currentColor over the FULL 100%x100% box, which is
      // what turned whole pages purple on hover. Squash the tints onto the
      // pseudo-elements like quasar.css and keep the base flat.
      yield {
        [symbols.selector]: (sel: string) => `body.desktop ${sel}:before`,
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0,
        'border-radius': 'inherit',
        transition:
          'background-color 0.3s cubic-bezier(0.25, 0.8, 0.5, 1), opacity 0.6s cubic-bezier(0.25, 0.8, 0.5, 1)'
      }
      yield {
        [symbols.selector]: (sel: string) => `body.desktop ${sel}:after`,
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0,
        'border-radius': 'inherit',
        transition:
          'background-color 0.3s cubic-bezier(0.25, 0.8, 0.5, 1), opacity 0.6s cubic-bezier(0.25, 0.8, 0.5, 1)'
      }
    }
  ],
  // --- Focusable / hoverable / manual-focusable ---
  //
  // The reference resets each wrapper's outline through the wind4 longhands and
  // then drives the helper's tint from the *wrapper's* state. Quasar's runtime
  // toggles `:focus-visible` where the reference bundle still uses `:focus`, so
  // both states are emitted for the focusable pair.
  //
  // One matcher per regex: the two states share a single generator, yields are
  // additive, so no regex is registered twice (a duplicate would silently shadow
  // the earlier matcher).
  [
    /^q-focusable$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `${sel}`,
        'outline-style': 'var(--un-outline-style, var(--q-outline-style))',
        'outline-width': '0px'
      }
      for (const state of [':focus', ':focus-visible']) {
        yield {
          [symbols.selector]: (sel: string) =>
            `body.desktop ${sel}${state} > .q-focus-helper`,
          background: 'currentColor',
          opacity: 0.1 // md3 state layer: focus +10%
        }
        yield {
          [symbols.selector]: (sel: string) =>
            `body.desktop ${sel}${state} > .q-focus-helper:after`,
          opacity: 0.4
        }
        yield {
          [symbols.selector]: (sel: string) =>
            `body.desktop ${sel}${state} > .q-focus-helper:before`,
          opacity: 0.1
        }
      }
      yield {
        [symbols.selector]: (sel: string) => `${sel}:focus-visible`,
        'outline-width': 'var(--q-focus-ring-width, 0px)',
        'outline-style': 'solid',
        'outline-color': 'var(--q-focus-ring-color, var(--q-primary))',
        'outline-offset': 'var(--q-focus-ring-offset, 2px)'
      }
    }
  ],
  [
    /^q-hoverable$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `${sel}`,
        'outline-style': 'var(--un-outline-style, var(--q-outline-style))',
        'outline-width': '0px'
      }
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel}:hover > .q-focus-helper`,
        background: 'currentColor',
        opacity: 0.08 // md3 state layer: hover +8% (was 0.15, read as a shadow)
      }
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel}:hover > .q-focus-helper:after`,
        opacity: 0.4
      }
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel}:hover > .q-focus-helper:before`,
        opacity: 0.1
      }
      // md3 state layer: press +10%, distinct from hover's +8%.
      //
      // The selector carries BOTH `:hover` and `:active` deliberately. These
      // declarations are identical to the focus rules above, so UnoCSS folds the
      // yield into that group — and that group is emitted *before* the :hover
      // rule, which would then win on source order alone (equal specificity). The
      // extra pseudo-class raises specificity so press beats hover wherever they
      // meet, independent of emission order. `body.desktop` already scopes this to
      // pointers, where a press implies the pointer is over the target.
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel}:hover:active > .q-focus-helper`,
        background: 'currentColor',
        opacity: 0.1
      }
    }
  ],
  [
    /^q-manual-focusable$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) => `${sel}`,
        'outline-style': 'var(--un-outline-style, var(--q-outline-style))',
        'outline-width': '0px'
      }
    }
  ],
  [
    /^q-manual-focusable--focused$/,
    function* (_, { symbols }: any): Generator<any, void, any> {
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel} > .q-focus-helper`,
        background: 'currentColor',
        opacity: 0.1 // md3 state layer: focus +10%
      }
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel} > .q-focus-helper:after`,
        opacity: 0.4
      }
      yield {
        [symbols.selector]: (sel: string) =>
          `body.desktop ${sel} > .q-focus-helper:before`,
        opacity: 0.1
      }
    }
  ]
]
