import type { Rule } from '@unocss/core'

export const itemRules = [
  [
    /^q-item$/,
    function* (_, { symbols }) {
      yield {
        display: 'flex',
        'flex-wrap': 'nowrap',
        padding: 'var(--q-item-padding-y) var(--q-space-lg)',
        'min-height': 'var(--q-item-min-height)',
        // Label colour role; the side sections override to on-surface-variant.
        color: 'inherit',
        transition: 'color 0.3s, background-color 0.3s',
        position: 'relative'
      }
      yield {
        [symbols.selector]: (selector) =>
          `.body--dark ${selector}.q-router-link--active`,
        color: 'var(--q-primary)'
      }
      yield {
        // The base rule's geometry, kept as the reference's longhands (the gate
        // measures longhands, not the shorthand), but taken from tokens. The
        // `min-height: 28px` that used to sit here was the literal copy that
        // beat the token and sized every item to 28px instead of md3's 56px —
        // and the block padding it declares here must be the token too, or it
        // overrides the shorthand and md2 never gets its spec's 4px.
        'padding-inline': 'var(--q-space-lg)',
        'padding-block': 'var(--q-item-padding-y)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}.q-router-link--active`,
        color:
          'color-mix(in oklab, var(--q-primary) var(--q-text-opacity), transparent)'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector} > .q-focus-helper + .q-item__section--thumbnail`,
        'margin-left': '-16px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector} > .q-item__section--thumbnail:first-child`,
        'margin-left': '-16px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector} > .q-item__section--thumbnail:last-of-type`,
        'margin-right': '-16px'
      }
      yield {
        // Dark overrides without a scheme-token equivalent stay literal, as the
        // reference emits them.
        [symbols.selector]: (selector) => `${selector}--dark`,
        color: 'color-mix(in oklab, #fff var(--q-text-opacity), transparent)',
        'border-color': 'rgba(255, 255, 255, 0.28)'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}--dark .q-item__label--caption`,
        color: 'rgba(255, 255, 255, 0.8)'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}--dark .q-item__label--overline`,
        color: 'rgba(255, 255, 255, 0.8)'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}--dark .q-item__label--header`,
        color: 'rgba(255, 255, 255, 0.64)'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}--dark .q-item__section--side:not(.q-item__section--avatar)`,
        color: 'rgba(255, 255, 255, 0.7)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--clickable`,
        cursor: 'pointer',
        'user-select': 'none'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--clickable`,
        cursor: 'pointer',
        'user-select': 'none'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--active`,
        // Selected colours are per style: md3 uses `secondary-container` with
        // `on-secondary-container` text, md2 `primary` at 12% with `primary`
        // text (specs/reference/normalized/{md3,md2}-lists.json). The reference
        // has no such rule at all.
        'background-color': 'var(--q-item-active-bg)',
        color: 'var(--q-item-active-color)'
      }
      yield {
        [symbols.selector]: (selector) => `.body--dark ${selector}--active`,
        color: 'var(--q-primary)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--active`,
        // Selected colours are per style: md3 uses `secondary-container` with
        // `on-secondary-container` text, md2 `primary` at 12% with `primary`
        // text (specs/reference/normalized/{md3,md2}-lists.json). The reference
        // has no such rule at all.
        'background-color': 'var(--q-item-active-bg)',
        color: 'var(--q-item-active-color)'
      }
      yield {
        [symbols.selector]: (selector) => `.body--dark ${selector}--active`,
        color: 'var(--q-primary)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--dense`,
        'min-height': 'var(--q-item-dense-min-height)',
        gap: 'var(--q-space-md)',
        // The reference declares the dense padding as logical longhands; the
        // inline value is the space token, the 2px block inset is Quasar's own
        // density (not part of the md3 list spec).
        'padding-inline': 'var(--q-space-lg)',
        // quasar: Quasar's dense item padding
        'padding-block': '2px'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--disabled`,
        opacity: 0.5,
        'pointer-events': 'none'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--inset`,
        'padding-left': 'calc(var(--q-space-md) + 56px)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--section`
      }
      yield {
        [symbols.selector]: (selector) => `${selector}--tag`
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section`,
        display: 'flex',
        'flex-direction': 'column',
        'flex-wrap': 'nowrap',
        'min-width': '0'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section`,
        display: 'flex',
        'flex-direction': 'column',
        'flex-wrap': 'nowrap',
        'min-width': '0',
        'align-items': 'stretch'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--side`,
        'justify-content': 'center',
        'min-width': '40px',
        'flex-shrink': 0,
        // Spec (md3-lists.json): leading/trailing icon slots are
        // on-surface-variant, not the label colour. This was the reported
        // "wrong text colour" in lists.
        color: 'var(--q-on-surface-variant)',
        'align-items': 'flex-start'
      }
      yield {
        [symbols.selector]: (selector: string) =>
          `${selector}__section--side > .q-avatar`,
        'font-size': 'var(--q-comp-md)'
      }
      yield {
        [symbols.selector]: (selector: string) =>
          `${selector}__section--side > .q-icon`,
        'font-size': 'var(--q-comp-icon)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--side`,
        'padding-right': '16px',
        flex: '0 1 auto !important',
        width: 'auto',
        color: 'var(--q-on-surface-variant)',
        'align-items': 'flex-start'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--main`,
        flex: '10000 1 0%',
        width: 'auto',
        'min-width': 0,
        'max-width': '100%'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}__section--main:has(> :last-child:nth-child(2))`,
        // quasar: Quasar's line-box height for the main section
        'min-height': '36px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}__section--main:has(> :last-child:nth-child(3))`,
        // quasar: Quasar's line-box height for the main section
        'min-height': '44px'
      }
      yield {
        [symbols.selector]: (selector: string) =>
          `${selector}__section--main ~ .q-item__section--side`,
        'align-items': 'flex-end',
        'padding-right': 0,
        'padding-left': '16px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}__section--main + ${selector}__section--main`,
        'margin-left': '8px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}__section--main:has(>:last-child:nth-child(2))`,
        // quasar: Quasar's line-box height for the main section
        'min-height': '36px'
      }
      yield {
        [symbols.selector]: (selector) =>
          `${selector}__section--main:has(>:last-child:nth-child(3))`,
        // quasar: Quasar's line-box height for the main section
        'min-height': '44px'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--avatar`,
        'min-width': '56px',
        color: 'inherit'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--avatar`,
        flex: '0 1 auto !important',
        'min-width': '56px',
        color: 'inherit'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--thumbnail`,
        flex: '0 1 auto !important'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--thumbnail img`,
        width: '100px',
        height: '56px'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label`,
        overflow: 'hidden',
        'text-overflow': 'ellipsis',
        'white-space': 'nowrap',
        // Reference sets 1.2em!important here; without it the label inherits
        // the typography line-height (21px instead of 16.8px at 14px).
        // quasar: Quasar's item label line-height
        'line-height': '1.2em'
      }
      yield {
        // The anatomy's one-line ellipsis is right for a label that names one fact. A label that
        // carries more must be able to say so, and Quasar already has the prop for it: `lines`
        // (2 and up) writes `-webkit-line-clamp` and `-webkit-box` inline, which cannot wrap while
        // `white-space: nowrap` stands. Anything carrying that clamp wins here.
        [symbols.selector]: (selector) =>
          `${selector}__label[style*="-webkit-line-clamp"]`,
        'white-space': 'normal'
      }
      yield {
        // ...and a label whose content is prose (a comment, a description, a date range) wraps
        // without a clamp, which `lines` cannot express. One documented variant, so an app does
        // not have to reach for utility classes on Quasar's own component.
        [symbols.selector]: (selector) => `${selector}__label--wrap`,
        'white-space': 'normal',
        overflow: 'visible',
        'text-overflow': 'clip'
      }
      yield {
        [symbols.selector]: (selector: string) =>
          `${selector}__label + .q-item__label`,
        'margin-top': '4px'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label`,
        // quasar: Quasar's item label line-height
        'line-height': '1.2em !important',
        'max-width': '100%'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label--caption`,
        // quasar: relative caption scaling, not a type role
        'font-size': '0.75em',
        // The caption derives from the label it sits under, so it survives a
        // caller-supplied surface. A named token assumed the surface was the
        // scheme's own: in the docs' `bg-grey-9 text-white` list it painted a
        // light-mode #3f4949 on #424242 — 1.08:1, measured over 230 docs
        // examples. 68% (not the reference's 54%) because 54% measures 3.73:1
        // on a light surface, below the 4.5 floor for 12px text.
        color: 'color-mix(in srgb, currentColor 68%, transparent)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label--header`,
        // Spec (md3-lists.json overline): label-small + on-surface-variant.
        // quasar: Quasar's header label size
        'font-size': '0.875rem',
        // quasar: Quasar's header label line-height
        'line-height': '1.25rem',
        'letter-spacing': '0.01786em',
        padding: 'var(--q-space-lg)',
        // Same governance as the caption above.
        color: 'color-mix(in srgb, currentColor 68%, transparent)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label--header`,
        // quasar: Quasar's header label size
        'font-size': '0.875rem',
        // quasar: wind4 spacing calc, not a type role
        'line-height': 'calc(var(--spacing) * 5)',
        'letter-spacing': '0.01786em',
        padding: '16px',
        color: 'color-mix(in srgb, currentColor 68%, transparent)'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label--inset`
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__section--nowrap`,
        'white-space': 'nowrap'
      }
      yield {
        [symbols.selector]: (selector) => `${selector}__label--overline`,
        color: 'var(--q-on-surface-variant)'
      }
    }
  ]
] as Rule[]

// AUD-026: the dead `q-item > .q-item__section--thumbnail` matcher was removed
// rather than re-targeted — the `q-item` matcher already emits dist's own
// declarations for both edges (`.q-item > .q-item__section--thumbnail:first-child`
// and the focus-helper sibling at -16px), so the combinator matcher was a
// duplicate leftover whose only effect was to fight that cascade.
/**
 * A phone-width row whose trailing slot holds a control must stack.
 *
 * The anatomy above gives the side section `flex: 0 1 auto` and its content no
 * shrink, so a wide control takes its full intrinsic width out of the row and
 * the main section — `min-width: 0`, `q-item__label` clipped to one line — gets
 * whatever is left. A `q-rating` at `size="2em"` measures 218px on a 360px
 * phone, which leaves the label 76px of the 207px its text needs: the value a
 * row exists to name is ellipsized to `name1 las…` while five stars sit beside
 * it. Shrinking the control cannot fix it (Quasar sets its size inline) and the
 * label cannot wrap (it is `nowrap` by design), so below the phone breakpoint
 * the row stacks instead: the label takes the row's full width and the control
 * sits under it, left-aligned.
 *
 * Scoped to the state controls — a rating, a toggle, a checkbox, a radio — not
 * to every control. Those are the ones whose intrinsic width can exceed the
 * row's spare space; a trailing button is one control wide (~72px with its
 * label) and leaves the label 240 of 272px, so it stays one line. Measured on
 * petboarding's pet card at 360px: including `button` in the list below turned
 * each of its three section-header rows from 65px into 145px for no gain in
 * legibility, which is the regression this boundary prevents. A plain label row,
 * and a row whose side is a badge or an avatar, are untouched for the same
 * reason: they were never squeezed. A UnoCSS rule body cannot carry an at-rule
 * (a nested `'@media …'` key is stringified as `[object Object]`), so this ships
 * as text through the media family in `src/index.ts`, like the dialog's
 * breakpoints.
 */
const ITEM_SIDE_CONTROL =
  '.q-item:has(> .q-item__section--side :is(.q-rating,.q-toggle,.q-checkbox,.q-radio))'

export const itemMediaCss =
  '@media (max-width: 599.98px){' +
  `${ITEM_SIDE_CONTROL}{flex-direction:column;align-items:stretch;row-gap:4px}` +
  // `padding: 0` cancels the 16px start padding `main ~ side` sets, so the
  // control's first icon lines up with the label above it.
  `${ITEM_SIDE_CONTROL} > .q-item__section--side{padding:0;min-width:0;align-items:flex-start;justify-content:flex-start}` +
  `${ITEM_SIDE_CONTROL} .q-item__label{white-space:normal;overflow:visible}` +
  '}'
