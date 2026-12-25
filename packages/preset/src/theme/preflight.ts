import type { Preflight } from '@unocss/core'
import type { ColorBlock } from './colors.js'
import type { StyleEntry, TokenBlock, TokenValue } from './types.js'
import { engineNamespaceTokens, quasarDefaults } from './engine.js'

/**
 * Emit CSS custom properties.
 * - Colors on :root (shared, from sourceColor)
 * - Default style tokens on body (zero-config; body so runtime setThemeColors
 *   overrides on document.body win over build-time values)
 * - Per-style overrides on body.quasar-style-{name} (only tokens that differ from default)
 * - Dark overrides on body.body--dark (shared palette) and a style's own dark-twin tokens
 */
export function createTokenPreflight(params: {
  colors: ColorBlock
  defaultStyle: StyleEntry
  styles: StyleEntry[]
}): Preflight {
  return {
    getCSS: () => {
      const parts: string[] = []
      // 1. Scheme roles + Quasar aliases on :root (shared).
      //
      // The roles are what the component rules reference (`color-mix(… var(--light-*)
      // …)`), and the reference defines them here rather than relying on a runtime
      // `setThemeColors()` call: a `var()` with no definition makes the whole
      // declaration invalid, so an undefined role does not fall back — it drops.
      parts.push(
        renderColorBlock(
          ':root',
          params.colors.light,
          params.colors.quasar,
          '',
          'light'
        )
      )
      // 1a⁰. The same aliases, restated on EVERY element.
      //
      // A custom property's `var()` references are substituted in the declaring element's
      // own computed value, and it is that resolved value that inherits. A `:root`-only
      // alias is therefore a build-time snapshot for the whole document: measured in the
      // harness, a wrapper that re-declared `--light-primary: #00696f` read its own
      // `--light-primary` correctly while `--q-primary` stayed `#6750a4` and its button kept
      // the source colour. Declaring the alias on `*` makes every element resolve it against
      // the tier-1 value it inherits, which is what "the semantic layer aliases tier 1"
      // actually promises. Single-level assignment (as with a Tailwind `--color-*` theme)
      // does not need this; an alias of an alias does.
      parts.push(renderColorAliasBlock('*', params.colors.light))
      // The dark block emits ONLY the `--dark-*` roles: `--q-*` is the light
      // palette's alias set and re-emitting it from the dark palette here would
      // clobber every light value (`--q-surface-container-low` became `#1c1b1e`,
      // so cards rendered near-black in light mode). The dark values reach
      // `--q-*` through `body.body--dark` and the `-dark` infix block below.
      parts.push(renderRoleBlock(':root', params.colors.dark, 'dark'))
      // 1a. Shape roles, as the md3 entry states them.
      parts.push(renderShapeRoles(':root', params.defaultStyle.tokens))
      // 1a′. Quasar's screen breakpoints. The Screen plugin parses
      // `--q-size-{xs,sm,md,lg,xl}` out of the stylesheet, and for a consumer
      // who disables Sass this preset replaces quasar.css wholesale — without
      // these five literals `$q.screen` misreads every breakpoint (the
      // component scale used to squat on `--q-size-sm` with `24px`, so the
      // app reported `xl` at every viewport). The component scale lives on
      // `--q-comp-*`, which Quasar does not reserve.
      parts.push(renderScreenBreakpoints(':root'))
      // 1b. The engine's theme namespaces, plus the defaults we own for the
      // declarations that read engine-internal names. Our rules reference
      // `--spacing` and friends (`calc(var(--spacing) * N)`, the corner radii,
      // the font weights) and a Quasar-only page never makes the engine emit
      // them — it emits a different block, or none at all. See
      // `engineNamespaceTokens` / `quasarDefaults` for the measurements.
      parts.push(
        renderNamespaceBlock(':root'),
        renderQuasarDefaultsBlock(':root')
      )
      // 1b′. `@property` registrations for the three custom properties whose
      // type is knowable. Unregistered, a custom property is an untyped token
      // stream: `--q-bg-opacity` unset on one element leaves
      // `color-mix(… var(--q-bg-opacity) …)` invalid at computed-value time
      // rather than falling back to `100%`, and `--q-col-span` typed as nothing
      // delays the failure to the `calc()` that divides by 12. Registration
      // states type, inheritance and initial value once; a browser without it
      // keeps today's behaviour, so this is additive.
      parts.push(renderPropertyRegistrations())
      // 1c. The flex addon's two-class companion. The preset's own `^flex$`
      // rule states it as well, but the engine claims the `flex` matcher first
      // and that rule never runs — see renderFlexInlineBlock.
      parts.push(renderFlexInlineBlock())
      // 2. Default style tokens on body (NOT :root: runtime setThemeColors
      // writes --light-*/--dark-* onto document.body, so --q-* aliases that
      // reference them must resolve against body to pick up the overrides)
      parts.push(renderTokenBlock('body', params.defaultStyle.tokens))
      // 2b. Shadow color primitives + computed shadow tokens on body,
      // mirroring quasar.css so var(--q-shadow-*) references resolve
      parts.push(renderShadowBlock('body'))
      // 2c. Quasar variables our rules name that quasar.css carries defaults for.
      // They have to be stated — this preset replaces quasar.css — or the
      // declarations using them are invalid and the property falls back to its
      // initial value: no shimmer on a skeleton, no motion on a transition.
      // Components whose JS sets them at runtime still override these.
      parts.push(
        'body {\n' +
          '  --q-skeleton-speed: 1500ms;\n' +
          '  --q-transition-duration: .3s;\n' +
          '  --q-transition-easing: cubic-bezier(0.215, 0.61, 0.355, 1);\n' +
          '}'
      )
      // 3. Per-style overrides (only diffs from default)
      for (const style of params.styles) {
        const diff = diffTokens(params.defaultStyle.tokens, style.tokens)
        if (Object.keys(diff).length > 0) {
          parts.push(renderTokenBlock(`body.quasar-style-${style.name}`, diff))
        }
      }
      // 4. Dark overrides: ONLY color tokens (shape/typography/etc are same in dark)
      const darkSelectors = [
        'body.body--dark',
        ...params.styles.map(
          (style) => `body.body--dark.quasar-style-${style.name}`
        )
      ]
      parts.push(renderColorDarkBlock(darkSelectors, params.colors.dark))
      // 4d. The default style's dark-side token values. A token may carry its
      // own dark value (see `TokenValue`), and without this only the *other*
      // styles got theirs — their diff is emitted in 4c, while the default
      // style's own dark side had nowhere to go. There is no colour category
      // here to clobber: `TokenBlock.color` is shared, not per-style, and its
      // dark counterparts are emitted in 4 above.
      //
      // Only tokens whose dark value differs from their light one belong here:
      // a pair-less token already resolves through step 2, and restating it
      // later would override a style's own light block in dark mode.
      const defaultDarkTokens = filterTokens(
        params.defaultStyle.tokens,
        (value) => tokenValue(value, 'dark') !== tokenValue(value, 'light')
      )
      if (Object.keys(defaultDarkTokens).length > 0) {
        parts.push(
          renderTokenBlock('body.body--dark', defaultDarkTokens, 'dark')
        )
      }
      // 4a. Dark overrides for the Quasar brand aliases (--q-dark-page etc.
      // would otherwise keep resolving to the light palette in dark mode)
      parts.push(renderQuasarDarkBlock(darkSelectors, params.colors))
      // 4b. Dark tokens on :root (for .q-dark utility to reference)
      parts.push(
        renderColorBlock(':root', params.colors.dark, undefined, '-dark')
      )
      // 4c. Per-style dark tokens. The shared colour blocks emitted in 4 and 4a
      // already list every `body.body--dark.quasar-style-<name>` selector, so
      // repeating their declarations per style only multiplied the sheet. Only
      // the style's own dark-twin tokens need a higher-specificity block here.
      for (const style of params.styles) {
        const selector = `body.body--dark.quasar-style-${style.name}`
        // The dark side of this style's tokens. The selector is a superset of
        // `body.quasar-style-<name>`, so these win in dark mode. Only tokens
        // the cascade would leave at the wrong value are emitted; see
        // `darkDiffTokens`.
        const darkDiff = darkDiffTokens(
          params.defaultStyle.tokens,
          style.tokens
        )
        if (Object.keys(darkDiff).length > 0) {
          parts.push(renderTokenBlock(selector, darkDiff, 'dark'))
        }
      }
      return parts.join('\n\n')
    }
  }
}

function renderColorBlock(
  selector: string,
  colors: TokenBlock['color'],
  quasar?: ColorBlock['quasar'],
  suffix = '',
  /** Emit `--<prefix>-<role>` alongside each `--q-<role>` (the scheme roles). */
  rolePrefix?: string
): string {
  const lines: string[] = []
  for (const [key, value] of Object.entries(colors)) {
    // `--q-*` is an ALIAS of the tier-1 token, not a copy of its value: a theme can then override
    // `--q-primary` on one subtree, and a wrapper that re-declares `--light-primary` re-resolves every
    // component inside it. Copying the literal — which this used to do — meant neither was possible:
    // the tier-1 and semantic layers were unrelated values that merely happened to match at build
    // time. The alias only re-resolves where it is declared, though: the `*` copy in 1a⁰ is what
    // makes a subtree inherit a *reference* rather than this element's resolved value.
    const alias = rolePrefix ? `var(--${rolePrefix}-${kebab(key)})` : value
    lines.push(`  --q${suffix}-${kebab(key)}: ${alias};`)
    if (rolePrefix) {
      lines.push(`  --${rolePrefix}-${kebab(key)}: ${value};`)
    }
  }
  if (quasar) {
    for (const [key, value] of Object.entries(quasar)) {
      lines.push(`  --q${suffix}-${key}: ${value};`)
    }
  }
  return `${selector} {\n${lines.join('\n')}\n}`
}

/**
 * The shape roles the reference states at `:root`
 * (`--shape-corner-extra-small` … `--shape-corner-extra-large`), taken from the
 * default style entry's corner scale. The `radius*` aliases are named separately
 * so they are not emitted twice.
 */
/**
 * Quasar aliases that mirror an MD3 role under a different name. `primary` and `secondary`
 * need no entry: the role and the alias are the same word.
 */
const QUASAR_ROLE_ALIAS: Record<string, string> = { accent: 'tertiary' }

/**
 * The `--q-*` semantic layer, aliased to the tier-1 roles on every element (see 1a⁰).
 *
 * `:root` keeps its own copy: that is the value a consumer reads off
 * `document.documentElement`, and the one parity tests compare with the engine palette. The
 * two agree by construction — `generateColorTokens` derives the Quasar aliases from the same
 * scheme roles — and the `*` copy is what a descendant with its own tier-1 override resolves.
 */
function renderColorAliasBlock(
  selector: string,
  colors: TokenBlock['color']
): string {
  const lines: string[] = []
  const emitted = new Set<string>()
  for (const key of Object.keys(colors)) {
    const prop = `--q-${kebab(key)}`
    emitted.add(prop)
    lines.push(`  ${prop}: var(--light-${kebab(key)});`)
  }
  for (const [alias, role] of Object.entries(QUASAR_ROLE_ALIAS)) {
    if (emitted.has(`--q-${alias}`)) continue
    lines.push(`  --q-${alias}: var(--light-${role});`)
  }
  return `${selector} {\n${lines.join('\n')}\n}`
}

/**
 * The selector plus its subtree, as two blocks.
 *
 * A body-scoped block that states `--q-*` used to reach the descendants by inheritance alone.
 * The `*` alias block (1a⁰) now declares `--q-*` on every element, and an element's own
 * declaration beats an inherited one, so a scheme/theme override has to name the subtree to
 * keep winning — exactly the reach inheritance gave it before, stated instead of assumed.
 *
 * Emit the listed selectors and their descendant wildcards as two blocks, each
 * with one declaration list. The selectors carry the dark palette for `body`
 * and every style class without repeating the declarations per style; both the
 * base and `*` selectors remain in the sheet for the parity ratchet.
 */
function subtreeBlock(selector: string | string[], lines: string[]): string {
  const body = lines.join('\n')
  const selectors = Array.isArray(selector) ? selector : [selector]
  const base = selectors.join(', ')
  const descendants = selectors.map((s) => `${s} *`).join(', ')
  return `${base} {\n${body}\n}\n${descendants} {\n${body}\n}`
}

/**
 * The scheme roles alone (`--light-*` / `--dark-*`), with no `--q-*` aliases.
 *
 * Used for the dark palette, which must not touch the `--q-*` names: those are
 * the light aliases, and writing the dark values there makes every light-mode
 * component render with dark surfaces.
 */
function renderRoleBlock(
  selector: string,
  colors: TokenBlock['color'],
  prefix: 'light' | 'dark'
): string {
  const lines: string[] = []
  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --${prefix}-${kebab(key)}: ${value};`)
  }
  return `${selector} {\n${lines.join('\n')}\n}`
}
function renderShapeRoles(selector: string, tokens: TokenCategories): string {
  const shape = asRecord(asRecord(tokens).shape ?? {})
  const lines: string[] = []
  for (const [key, value] of Object.entries(shape)) {
    if (!key.startsWith('corner') || key === 'cornerCircle') continue
    if (key === 'cornerFull' && !value) continue
    lines.push(`  --shape-${kebab(key)}: ${value};`)
  }
  return `${selector} {\n${lines.join('\n')}\n}`
}

/** The engine's theme namespaces, which it emits only alongside its own utilities. */
function renderNamespaceBlock(selector: string): string {
  const lines = Object.entries(engineNamespaceTokens).map(
    ([prop, value]) => `  ${prop}: ${value};`
  )
  return `${selector} {\n${lines.join('\n')}\n}`
}

/**
 * Quasar's screen-breakpoint literals (`ui/src/css/core/size.sass`, the values
 * the Screen plugin reads by name): 0 / 600 / 1024 / 1440 / 1920px.
 * Transcribed from the arbiter (`ui/dist/quasar.css`), never derived here.
 */
const SCREEN_BREAKPOINTS: [property: string, value: string][] = [
  ['--q-size-xs', '0'],
  ['--q-size-sm', '600px'],
  ['--q-size-md', '1024px'],
  ['--q-size-lg', '1440px'],
  ['--q-size-xl', '1920px']
]

/**
 * `@property` registrations for the custom properties whose type is knowable.
 *
 * `--q-bg-opacity` / `--q-text-opacity` feed `color-mix(in oklab, … var(--q-…),
 * transparent)`, which needs a `<percentage>`; unregistered, a missing value
 * (or one written as a number, as an engine's own opacity token is) makes the
 * whole declaration invalid at computed-value time. `--q-col-span` is only ever
 * read through `calc(var(--q-col-span) / 12 * 100%)`, so `<integer>` is the
 * correct syntax and `12` the full width.
 *
 * `inherits: false` because each of the three is declared by the element that
 * uses it (`col-6` sets its own span, a `bg-*` utility its own opacity) and a
 * child inheriting a parent's span would be a bug, not a feature.
 */
const PROPERTY_REGISTRATIONS: [
  property: string,
  syntax: string,
  initial: string
][] = [
  ['--q-bg-opacity', '<percentage>', '100%'],
  ['--q-text-opacity', '<percentage>', '100%'],
  ['--q-col-span', '<integer>', '12']
]

function renderPropertyRegistrations(): string {
  return PROPERTY_REGISTRATIONS.map(
    ([property, syntax, initial]) =>
      `@property ${property} {\n  syntax: "${syntax}";\n  inherits: false;\n  initial-value: ${initial};\n}`
  ).join('\n\n')
}

/** The five breakpoints, stated once at `:root` (same mechanism as the shape roles). */
function renderScreenBreakpoints(selector: string): string {
  const lines = SCREEN_BREAKPOINTS.map(
    ([prop, value]) => `  ${prop}: ${value};`
  )
  return `${selector} {\n${lines.join('\n')}\n}`
}

/**
 * Quasar's flex addon pairs each base utility with a two-class `.inline`
 * companion (`ui/src/css/core/flex.sass`): `.row,.column,.flex { display: flex }`
 * and `.row.inline,.column.inline,.flex.inline { display: inline-flex }`.
 * Transcribed from the arbiter, like the breakpoints above.
 *
 * The preset's own `^flex$` rule yields that companion too, but the engine's
 * `flex` utility claims the matcher first, so the rule never runs and the
 * companion never reaches the sheet. `.row`/`.column` have no engine
 * counterpart, which is why only `flex` was missing. UnoCSS takes the first
 * rule that matches a token, so no rule of ours can win that race — but the
 * two-class selector does not need to: 0,2,0 outranks `.flex`'s 0,1,0 wherever
 * both apply, so position in the sheet is irrelevant.
 *
 * QBadge ships `class="q-badge flex inline …"`. Without the companion
 * `.flex{display: flex}` is its only match, and the badge stretches to its
 * block parent (287×16 on /admin/invoices at 1440) with its label clipped at
 * 375 (`scrollWidth 42 > clientWidth 40`).
 */
const FLEX_INLINE_SELECTORS = '.row.inline, .column.inline, .flex.inline'

function renderFlexInlineBlock(): string {
  return `${FLEX_INLINE_SELECTORS} {\n  display: inline-flex;\n}`
}

/** Our own defaults for the declarations that read engine-internal names. */
function renderQuasarDefaultsBlock(selector: string): string {
  const lines = Object.entries(quasarDefaults).map(
    ([prop, value]) => `  ${prop}: ${value};`
  )
  return `${selector} {\n${lines.join('\n')}\n}`
}
/** Shadow primitives + computed shadow tokens, mirroring quasar.css body block */
function renderShadowBlock(selector: string): string {
  const lines = [
    '  --q-shadow-color: #000;',
    '  --q-dark-shadow-color: #fff;',
    '  --q-shadow-umbra: color-mix(in srgb, var(--q-shadow-color) 20%, transparent);',
    '  --q-shadow-penumbra: color-mix(in srgb, var(--q-shadow-color) 14%, transparent);',
    '  --q-shadow-ambient: color-mix(in srgb, var(--q-shadow-color) 12%, transparent);',
    '  --q-shadow-inset: color-mix(in srgb, var(--q-shadow-color) 70%, transparent);',
    '  --q-shadow-layout: color-mix(in srgb, var(--q-shadow-color) 24%, transparent);',
    '  --q-dark-shadow-umbra: color-mix(in srgb, var(--q-dark-shadow-color) 20%, transparent);',
    '  --q-dark-shadow-penumbra: color-mix(in srgb, var(--q-dark-shadow-color) 14%, transparent);',
    '  --q-dark-shadow-ambient: color-mix(in srgb, var(--q-dark-shadow-color) 12%, transparent);',
    '  --q-dark-shadow-inset: color-mix(in srgb, var(--q-dark-shadow-color) 70%, transparent);',
    '  --q-dark-shadow-layout: color-mix(in srgb, var(--q-dark-shadow-color) 24%, transparent);'
  ]
  return `${selector} {\n${lines.join('\n')}\n}`
}

function renderColorDarkBlock(
  selectors: string[],
  colors: TokenBlock['color']
): string {
  const lines: string[] = []
  for (const [key] of Object.entries(colors)) {
    // Same alias rule for the dark palette, so a runtime `setThemeColors()` that writes `--dark-*`
    // reaches the components without a second write to `--q-*`.
    lines.push(`  --q-${kebab(key)}: var(--dark-${kebab(key)});`)
  }
  return subtreeBlock(selectors, lines)
}

/**
 * Quasar brand aliases remapped to the dark palette. Mirrors the `quasar`
 * block of generateColorTokens (primary/secondary/accent/dark-page/dark)
 * so --q-dark-page etc. resolve dark under body.body--dark. The status
 * colours are *not* scheme-independent: they carry the money columns' text
 * *and* the fills under white labels, so dark takes its own rung (see
 * STATUS_TONE in theme/colors.ts). info/warning stay shared — nothing in the
 * app renders them, so no contrast measurement covers them.
 */
function renderQuasarDarkBlock(
  selectors: string[],
  colors: ColorBlock
): string {
  const dark = asRecord(colors.dark)
  // NOTE: --q-primary/--q-secondary are already swapped by renderColorDarkBlock
  // above (identical values); only aliases with no Material-key equivalent go here.
  const pairs: Array<[string, string]> = [['--q-accent', dark['tertiary']]]
  // A ColorBlock built by hand (the preflight specs pass `quasar: {}`) has no
  // status rungs; only a real generateColorTokens() carries them.
  if (colors.quasarDark) {
    pairs.push(
      ['--q-positive', colors.quasarDark.positive],
      ['--q-negative', colors.quasarDark.negative]
    )
  }
  pairs.push(
    ['--q-dark-page', dark['background']],
    ['--q-dark', dark['surface']]
  )
  const lines = pairs.map(([prop, value]) => `  ${prop}: ${value};`)
  return subtreeBlock(selectors, lines)
}

type TokenCategories = Omit<TokenBlock, 'color'>

// SAFETY: every token category is a Record<string,string> at runtime; the typed
// interfaces (ShapeTokens, TypographyTokens, ...) have no index signature.
const asRecord = (o: unknown): Record<string, string> =>
  o as Record<string, string>

/**
 * The light or dark side of a token value.
 *
 * SAFETY: token records are indexed as `unknown`, so the parameter is widened at
 * the boundary, but every value inside a `TokenBlock` is a `TokenValue` and a
 * value that is not a `{ light, dark }` pair is returned unchanged.
 */
export function tokenValue(
  value: unknown,
  mode: 'light' | 'dark' = 'light'
): TokenValue {
  if (
    value !== null &&
    typeof value === 'object' &&
    'light' in value &&
    'dark' in value
  ) {
    return (value as { light: string; dark: string })[mode]
  }
  // SAFETY: a value that is not a pair is one the `TokenBlock` already stored as
  // a `TokenValue` (see the signature note above); the cast only restores that.
  return value as TokenValue
}

/** Role shorthand: `[weight] size[/line-height] family`. */
const FONT_ROLE =
  /^(?:(\d{3})\s+)?(\d+(?:\.\d+)?(?:px|em|rem))\s*(?:\/\s*([^\s]+))?\s+(.+)$/

function renderTokenBlock(
  selector: string,
  tokens: Partial<TokenCategories> | TokenCategories,
  mode: 'light' | 'dark' = 'light'
): string {
  const lines: string[] = []
  for (const [category, categoryTokens] of Object.entries(tokens)) {
    if (!categoryTokens) continue
    for (const [key, value] of Object.entries(asRecord(categoryTokens))) {
      lines.push(`  --q-${kebab(key)}: ${tokenValue(value, mode)};`)
      if (category !== 'typography' || typeof value !== 'string') continue
      // A typography role is a font shorthand (`400 16px/24px Roboto`) and the
      // components need its parts individually — a rule that sets only
      // `font-size` cannot reference a shorthand. The parts are derived here
      // rather than restated per style, so a role stays the single source of
      // truth for every style. Keys that are not shorthands (`fontFamily`, the
      // state opacities) simply do not match the pattern.
      const role = FONT_ROLE.exec(value)
      if (role === null) continue
      const [, weight, size, lineHeight, family] = role
      if (weight !== undefined) {
        lines.push(`  --q-${kebab(key)}-weight: ${weight};`)
      }
      lines.push(`  --q-${kebab(key)}-size: ${size};`)
      if (lineHeight !== undefined) {
        lines.push(`  --q-${kebab(key)}-line-height: ${lineHeight};`)
      }
      lines.push(`  --q-${kebab(key)}-family: ${family};`)
    }
  }
  return `${selector} {\n${lines.join('\n')}\n}`
}

function diffTokens(
  defaultTokens: TokenCategories,
  styleTokens: TokenCategories
): Partial<TokenCategories> {
  const diff: Record<string, Record<string, unknown>> = {}
  for (const [category, categoryTokens] of Object.entries(styleTokens)) {
    const defaultCategory = defaultTokens[category as keyof TokenCategories]
    const categoryDiff: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(asRecord(categoryTokens))) {
      if (tokenValue(asRecord(defaultCategory)[key]) !== tokenValue(value)) {
        categoryDiff[key] = value
      }
    }
    if (Object.keys(categoryDiff).length > 0) {
      diff[category] = categoryDiff
    }
  }
  return diff as Partial<TokenCategories>
}

/**
 * Only the style tokens still needed in dark mode. Step 4d emits the default's
 * dark variants after the style's light block, so a token is emitted here when
 * that dark block changes it, or when the style itself has a dark twin.
 */
function darkDiffTokens(
  defaultTokens: TokenCategories,
  styleTokens: TokenCategories
): Partial<TokenCategories> {
  const diff: Record<string, Record<string, unknown>> = {}
  for (const [category, categoryTokens] of Object.entries(styleTokens)) {
    const defaultCategory = asRecord(
      defaultTokens[category as keyof TokenCategories]
    )
    const categoryDiff: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(asRecord(categoryTokens))) {
      const defaultValue = defaultCategory[key]
      const defaultDarkChanges =
        tokenValue(defaultValue, 'dark') !== tokenValue(defaultValue, 'light')
      const needed = defaultDarkChanges
        ? tokenValue(value, 'dark') !== tokenValue(defaultValue, 'dark')
        : tokenValue(value, 'dark') !== tokenValue(value, 'light')
      if (needed) {
        categoryDiff[key] = value
      }
    }
    if (Object.keys(categoryDiff).length > 0) {
      diff[category] = categoryDiff
    }
  }
  return diff as Partial<TokenCategories>
}

function filterTokens(
  tokens: Partial<TokenCategories> | TokenCategories,
  keep: (value: unknown) => boolean
): Partial<TokenCategories> {
  const filtered: Record<string, Record<string, unknown>> = {}
  for (const [category, categoryTokens] of Object.entries(tokens)) {
    if (!categoryTokens) continue
    const kept: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(asRecord(categoryTokens))) {
      if (keep(value)) kept[key] = value
    }
    if (Object.keys(kept).length > 0) {
      filtered[category] = kept
    }
  }
  return filtered as Partial<TokenCategories>
}

function kebab(str: string): string {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}
