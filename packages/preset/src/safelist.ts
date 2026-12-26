/**
 * Classes that exist and nothing extracts.
 *
 * The extractors in `src/extractor.ts` supply two open-ended families: a
 * component's whole vocabulary once the markup mentions the component
 * (`<q-btn>`, `QBtn`), and the classes a value names
 * (`icon="chevron-down"` -> `i-mdi-chevron-down`,
 * `transition-show="scale"` -> `q-transition--scale-*`). The generated file's
 * `globalClasses` export is a reference vocabulary (palette shades are derived from
 * prop values by the value extractor, not safelisted wholesale).
 *
 * What remains is below: classes Quasar applies with no signal in the consuming
 * source, classes the preset keys its own base rules on, and the components an app
 * drives through a plugin API, whose name never reaches the extractor. Entries are
 * removed only when no arbiter knows them — not Quasar's source, not a rendered
 * page, not the reference bundle. `scripts/compose-safelist.mjs` re-derives the
 * list, and the harness's `tests/missing-css-classes.spec.ts` report is what
 * verifies it.
 */
import { md3Tokens } from './core/colors/md3-tokens.js'

export const quasarSafelist: string[] = [
  /** 277 base entries. */
  'absolute',
  'absolute-bottom',
  'absolute-bottom-left',
  'absolute-bottom-right',
  'absolute-center',
  'absolute-full',
  'absolute-left',
  'absolute-right',
  'absolute-top',
  'absolute-top-left',
  'absolute-top-right',
  'all-pointer-events',
  'bg-accent',
  'bg-amber',
  'bg-black',
  'bg-blue',
  'bg-blue-grey',
  'bg-brown',
  'bg-cyan',
  'bg-dark',
  'bg-deep-orange',
  'bg-deep-purple',
  'bg-green',
  'bg-green-1',
  'bg-grey',
  'bg-grey-1',
  'bg-grey-3',
  'bg-grey-5',
  'bg-grey-6',
  'bg-grey-7',
  'bg-grey-8',
  'bg-grey-9',
  'bg-indigo',
  'bg-info',
  'bg-light-blue',
  'bg-light-green',
  'bg-lime',
  'bg-negative',
  'bg-orange',
  'bg-pink',
  'bg-positive',
  'bg-primary',
  'bg-purple',
  'bg-red',
  'bg-secondary',
  'bg-teal',
  'bg-warning',
  'bg-white',
  'bg-yellow',
  'block',
  'border-grey-3',
  'border-radius-inherit',
  'col',
  'col-grow',
  'col-lg-3',
  'col-md-4',
  'col-sm-6',
  'col-xs-12',
  'column',
  'content-center',
  'cursor-pointer',
  'desktop',
  'desktop-hide',
  'desktop-only',
  'electron',
  'electron-hide',
  'electron-only',
  'fit',
  'fixed',
  'fixed-bottom',
  'fixed-bottom-left',
  'fixed-bottom-right',
  'fixed-center',
  'fixed-full',
  'fixed-left',
  'fixed-right',
  'fixed-top',
  'fixed-top-left',
  'fixed-top-right',
  'flex',
  'flex-center',
  'flip-horizontal',
  'flip-vertical',
  'full-height',
  'full-width',
  'glossy',
  'gt-lg',
  'gt-md',
  'gt-sm',
  'gt-xs',
  'hidden',
  'hide-scrollbar',
  'inline',
  'inline-flex',
  'invisible',
  'items-between',
  'items-center',
  'items-end',
  'items-start',
  'items-stretch',
  'justify-between',
  'justify-center',
  'justify-end',
  'justify-start',
  'lg',
  'lg-hide',
  'lt-lg',
  'lt-md',
  'lt-sm',
  'lt-xl',
  'md',
  'md-hide',
  'mobile-hide',
  'mobile-only',
  'no-border',
  'no-border-radius',
  'no-box-shadow',
  'no-margin',
  'no-outline',
  'no-padding',
  'no-pointer-events',
  'no-scroll',
  'no-shadow',
  'no-transition',
  'no-wrap',
  'non-selectable',
  'orientation-landscape',
  'orientation-portrait',
  'overflow-auto',
  'overflow-hidden',
  'overflow-hidden-y',
  'print-hide',
  'print-only',
  'q-body',
  'q-body--force-scrollbar-x',
  'q-body--force-scrollbar-y',
  'q-body--prevent-scroll',
  'q-dialog-plugin',
  'q-document--clip-scroll',
  'q-document--pin-body',
  'q-document--prevent-scroll',
  'q-document--reserve-scrollbar',
  'q-electron-drag',
  'q-electron-drag--exception',
  'q-gutter-lg',
  'q-gutter-md',
  'q-gutter-x-sm',
  'q-gutter-x-xs',
  'q-gutter-xs',
  'q-hoverable',
  'q-link',
  'q-mb-auto',
  'q-mb-lg',
  'q-mb-md',
  'q-mb-none',
  'q-mb-sm',
  'q-mb-xs',
  'q-message-container',
  'q-message-received',
  'q-message-text-content',
  'q-ml-auto',
  'q-ml-sm',
  'q-mr-auto',
  'q-mr-sm',
  'q-mt-auto',
  'q-mt-sm',
  'q-mt-xs',
  'q-mx-auto',
  'q-my-auto',
  'q-no-input-spinner',
  'q-no-ssr',
  'q-pa-none',
  'q-pa-sm',
  'q-pa-xs',
  'q-panel',
  'q-panel-parent',
  'q-pb-xs',
  'q-px-sm',
  'q-ripple',
  'q-ripple__inner',
  'q-ripple__inner--enter',
  'q-ripple__inner--leave',
  'q-scroll-area',
  'q-touch',
  'q-touch-x',
  'q-touch-y',
  'readonly',
  'relative-position',
  'reverse-wrap',
  'rotate-180',
  'rounded-borders',
  'row',
  'scroll--mobile',
  'scroll-x',
  'scroll-y',
  'self-center',
  'self-end',
  'self-start',
  'self-stretch',
  'shrink',
  'sm',
  'sm-hide',
  'text-accent',
  'text-amber',
  'text-black',
  'text-blue',
  'text-blue-grey',
  'text-body1',
  'text-body2',
  'text-brown',
  'text-caption',
  'text-center',
  'text-cyan',
  'text-dark',
  'text-deep-orange',
  'text-deep-purple',
  'text-green',
  'text-green-1',
  'text-grey',
  'text-grey-1',
  'text-grey-3',
  'text-grey-5',
  'text-grey-6',
  'text-grey-7',
  'text-grey-8',
  'text-grey-9',
  'text-h2',
  'text-h4',
  'text-h5',
  'text-h6',
  'text-indigo',
  'text-info',
  'text-left',
  'text-light-blue',
  'text-light-green',
  'text-light-primary',
  'text-lime',
  'text-negative',
  'text-no-wrap',
  'text-orange',
  'text-overline',
  'text-pink',
  'text-positive',
  'text-primary',
  'text-purple',
  'text-red',
  'text-right',
  'text-secondary',
  'text-subtitle1',
  'text-subtitle2',
  'text-teal',
  'text-warning',
  'text-weight-medium',
  'text-weight-regular',
  'text-white',
  'text-yellow',
  'touch',
  'touch-hide',
  'touch-only',
  'transition-0',
  'transparent',
  'vertical-bottom',
  'vertical-middle',
  'vertical-top',
  'window-height',
  'window-width',
  'wrap',
  'xl',
  'xl-hide',
  'xs',
  'xs-hide',
  'z-fullscreen',
  'z-inherit',
  'z-marginals',
  'z-max',
  'z-notify',
  'z-top'
]

/**
 * Classes a Quasar plugin drives, keyed by plugin. Only the plugins the app
 * declares join the safelist (QuasarPreset({ plugins })), matching how main
 * couples pluginSafelistMap — an app that never calls $q.notify() never carries
 * the notification classes.
 */
export const pluginSafelistMap: Record<string, string[]> = {
  BottomSheet: ['q-bottom-sheet'],
  Dialog: [
    'q-dialog',
    // The plugin's `options` mode builds a QOptionGroup in Quasar's own JS
    // (`DialogPluginComponent` -> `getOptions`), whose `type` is `radio`,
    // `checkbox` or `toggle`. A dialog is a call, not a tag, so the group and the
    // control it holds are named in no source the extractor reads, and each base
    // here yields its whole family from the component's own rule.
    'q-option-group',
    'q-radio',
    'q-checkbox',
    'q-toggle'
  ],
  Loading: ['q-loading'],
  Notify: ['q-notification', 'q-notifications']
}

/**
 * The MD3 role family, in the same `text-`/`bg-` shape as the palette block
 * above and derived from the rule list so the two cannot drift.
 *
 * Quasar components take a colour *name* and apply the matching class at
 * runtime: `color="error"` puts `text-error` on the element with no mention of
 * it anywhere in the consuming source, which is exactly the case this file
 * exists for. The palette block covers Quasar's own names; without the roles,
 * the class the DOM asks for had no rule, so the declaration fell back to the
 * component's own variable — a flat button asked for `color="error"` painted
 * `--q-primary` (measured in petboarding, 2026-10-14).
 *
 * The family is semantic, not cartesian: a role joins as `text-` unless it is a
 * pure fill, and as `bg-` unless it is an ink. Emitting both for every role
 * painted text with a surface role and put a light ink behind text, which is
 * what `markdown-dark.test.ts` refuses by name.
 *
 * The utility wins the cascade once it exists: `.text-error` is emitted after
 * `.q-btn--flat`, so the component rule does not out-specify it (ADR 0019, and
 * the companion test pins the order).
 */

/** Roles that are only ever a fill: a surface and its ramp, the page background,
 *  the inverse surface, and the two shades. Never a text colour. */
const fillOnlyRoles = [
  'surface',
  'background',
  'inverse-surface',
  'shadow',
  'scrim'
]
const isFillOnly = (token: string) =>
  fillOnlyRoles.includes(token) || token.startsWith('surface-')

/** Ink roles (`on-*`) are the pair of a fill, never a background. */
const isInk = (token: string) => token.startsWith('on-')

export const md3TokenSafelist: string[] = md3Tokens.flatMap((token) => [
  ...(isFillOnly(token) ? [] : [`text-${token}`]),
  ...(isInk(token) ? [] : [`bg-${token}`])
])
