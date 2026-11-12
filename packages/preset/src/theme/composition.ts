import type { Preflight } from '@unocss/core'
import { registryProperties } from '../rules/registry.js'

/**
 * The composition layer: themes, recipes and part overrides expressed as data, so an app can name a
 * theming altitude without writing CSS.
 *
 * Three altitudes, each one a smaller blast radius than the one before:
 *
 * - **theme** — a set of token values under `body.quasar-theme-<name>`; activate it by adding the
 *   class. Only custom properties are emitted, so a theme cannot outrank a rule.
 * - **recipe** — a named bundle of part overrides, referenced by a theme (`recipes: [...]`) or
 *   enabled globally (`recipes` option). Same rows as `parts`, just packaged. A recipe a theme
 *   references is emitted *inside* that theme (`body.quasar-theme-<name> <selector>`), so the rows
 *   only exist while the theme is on; one listed in the `recipes` option is emitted unscoped,
 *   because it is meant to apply everywhere.
 * - **part** — declarations for a selector, merged over whatever the preset and Quasar already ship.
 *   With `replace` the selector's registry default row is first dropped — the row the preset (or
 *   Quasar) states for that selector — and only that: each of the row's own properties is reset
 *   with `revert`, never `all`. A blanket reset also reverts declarations the row never stated,
 *   which is how a floating badge lost the `background-color` its own `.bg-primary` class supplies
 *   (measured: `rgb(103, 80, 164)` → `rgba(0, 0, 0, 0)`).
 *
 *   `replace` takes two forms:
 *
 *   - `['.q-badge--floating']` — reset the properties the preset's own rule declares for that
 *     selector (read from the rule itself, see `rules/registry.ts`). Unrelated declarations, such
 *     as a utility class's background, are left alone.
 *   - `{ '.q-badge--floating': ['position', 'top'] }` — reset exactly these properties, for a row
 *     whose defaults live in Quasar's stylesheet rather than in this preset (or when only part of a
 *     row should go).
 *
 *   A selector the preset cannot resolve keeps the old blanket `all: revert` reset — dropping a row
 *   this preset does not model can only be expressed that way — so existing callers keep working.
 *
 * Everything is emitted as one preflight. Specificity (`body <selector>`, 0-1-1 — and 0-2-1 for a
 * theme-scoped recipe row) beats a single-class rule (0-1-0), so a part override wins over the
 * preset's rules without touching them.
 */

export type CssDeclarations = Record<string, string | number>

/** A replace-mode row: the selectors it redefines, and which of them to reset first. */
export interface ReplaceRow {
  selectors: Record<string, CssDeclarations>
  /**
   * Selectors to reset before this row applies — resetting the properties the preset's own rule
   * declares for the selector. The map form states those properties explicitly. See the header.
   */
  replace?: string[] | Record<string, string[]>
}

/** A part is either a plain map of selector → declarations, or a replace-mode row. */
export type PartOverride = Record<string, CssDeclarations> | ReplaceRow

const isReplaceRow = (part: PartOverride): part is ReplaceRow =>
  typeof part === 'object' && part !== null && 'selectors' in part

const isPartsSpec = (
  value: ComponentParts | QuasarPartsSpec
): value is QuasarPartsSpec =>
  typeof value === 'object' &&
  value !== null &&
  'component' in value &&
  'parts' in value

/** Parts of one component, keyed by part name (`header`, `floating`, `root`, …). */
export type ComponentParts = Record<string, PartOverride>

export interface QuasarPartsSpec {
  component: string
  parts: ComponentParts
}

export interface QuasarRecipeSpec {
  name: string
  /** Parts keyed by component, exactly as `parts` in the preset options. */
  parts: Record<string, ComponentParts>
}

export interface QuasarThemeSpec {
  name: string
  /** The style whose tokens this theme starts from (`md3`, `md2`, …). Informational. */
  extends?: string
  /** Semantic roles: `{ primary: '#7e525f' }` → `--q-primary`. */
  roles?: Record<string, string>
  /** Component tokens: `{ btn: { radius: '12px' } }` → `--q-btn-radius`. */
  component?: Record<string, Record<string, string | number>>
  /** Recipe names this theme activates. */
  recipes?: string[]
}

/**
 * Recipes are declared once and enabled by name, so a theme can reference one that is defined in
 * another module without importing it.
 */
const recipeRegistry = new Map<string, QuasarRecipeSpec>()

export function defineQuasarParts(
  component: string,
  parts: ComponentParts
): QuasarPartsSpec {
  return { component, parts }
}

export function defineRecipe(
  name: string,
  spec: { parts: Record<string, ComponentParts> }
): QuasarRecipeSpec {
  const recipe: QuasarRecipeSpec = { name, parts: spec.parts }
  recipeRegistry.set(name, recipe)
  return recipe
}

export function defineQuasarTheme(spec: QuasarThemeSpec): QuasarThemeSpec {
  return spec
}

export function getRecipe(name: string): QuasarRecipeSpec | undefined {
  return recipeRegistry.get(name)
}

const kebab = (value: string) => value.replace(/([A-Z])/g, '-$1').toLowerCase()

interface Row {
  selector: string
  declarations: CssDeclarations
  /** Properties to `revert` before the row applies; `null` in merge mode. */
  reset: string[] | null
  /** The theme that activated this row, if a theme's recipe contributed it. */
  theme?: string
}

/**
 * The properties a replace-mode row resets before applying its own declarations.
 *
 * The array form asks the preset's own rules for the row's properties; the map form states them.
 * The row's own declarations are left out of the reset — reverting a property and then declaring it
 * again in the same block is one declaration too many. A selector this preset cannot resolve keeps
 * `all`, the blanket reset, because nothing narrower is known to drop.
 */
function resetProperties(
  replace: ReplaceRow['replace'],
  selector: string,
  declarations: CssDeclarations
): string[] | null {
  if (replace === undefined) return null
  const explicit = Array.isArray(replace) ? undefined : replace[selector]
  const listed = Array.isArray(replace)
    ? replace.includes(selector)
    : explicit !== undefined
  if (!listed) return null
  const properties = explicit ?? registryProperties(selector) ?? ['all']
  if (properties.includes('all')) return ['all']
  const own = new Set(Object.keys(declarations).map(kebab))
  return properties.filter((property) => !own.has(kebab(property)))
}

function rowsFromParts(
  parts: Record<string, ComponentParts>,
  theme?: string
): Row[] {
  const rows: Row[] = []
  for (const componentParts of Object.values(parts)) {
    for (const part of Object.values(componentParts)) {
      if (isReplaceRow(part)) {
        for (const [selector, declarations] of Object.entries(part.selectors)) {
          rows.push({
            selector,
            declarations,
            reset: resetProperties(part.replace, selector, declarations),
            theme
          })
        }
        continue
      }
      for (const [selector, declarations] of Object.entries(part)) {
        rows.push({ selector, declarations, reset: null, theme })
      }
    }
  }
  return rows
}

function renderRow(row: Row): string {
  const lines: string[] = []
  // `revert` rolls a property back past author CSS — Quasar's own floating-badge offsets — before
  // the row's declarations apply. Only an explicit `replace` does this; a merge never can, which is
  // the whole difference between altitudes 3 and 5. It is per property, not `all`: a blanket reset
  // also reverts what the row never stated (see the header).
  // `!important` because the preset's own part rows ship `!important` (a floating badge sets
  // `position/top` that way). Without it the reset loses and `replace` silently does nothing —
  // measured: position stayed `absolute`.
  for (const property of row.reset ?? [])
    lines.push(`  ${kebab(property)}: revert !important;`)
  // In replace mode the row's own declarations need `!important` too: a `revert !important` outranks
  // an ordinary declaration of the same rule, so `z-index: 30` alone lost and the badge computed
  // `auto` (measured).
  const important = row.reset === null ? '' : ' !important'
  for (const [property, value] of Object.entries(row.declarations)) {
    lines.push(`  ${kebab(property)}: ${String(value)}${important};`)
  }
  // A theme activates its recipes by class, so their rows are emitted inside that class: an
  // unscoped row would stay applied with the theme off, which is exactly the failure a theme is
  // supposed to prevent.
  const scope =
    row.theme === undefined ? '' : `.quasar-theme-${kebab(row.theme)}`
  return `body${scope} ${row.selector} {\n${lines.join('\n')}\n}`
}

function renderTheme(theme: QuasarThemeSpec): string {
  const lines: string[] = []
  for (const [role, value] of Object.entries(theme.roles ?? {})) {
    lines.push(`  --q-${kebab(role)}: ${value};`)
  }
  for (const [component, tokens] of Object.entries(theme.component ?? {})) {
    for (const [token, value] of Object.entries(tokens)) {
      lines.push(`  --q-${kebab(component)}-${kebab(token)}: ${String(value)};`)
    }
  }
  if (lines.length === 0) return ''
  // The subtree is named, not inherited: the token preflight restates `--q-*` on every element,
  // so a role pinned on `body` alone would only reach `body` itself. `body.quasar-theme-x *`
  // restores the reach inheritance used to give a theme, and keeps the documented altitude
  // order — a theme is the higher rung, so its role pin shadows a tier-1 wrapper override
  // below it. Two blocks, not a selector list, for the same reason as `subtreeBlock` in the
  // token preflight: the theme block keeps its own exact selector.
  const selector = `body.quasar-theme-${kebab(theme.name)}`
  const body = lines.join('\n')
  return `${selector} {\n${body}\n}\n${selector} * {\n${body}\n}`
}

export interface CompositionOptions {
  themes?: QuasarThemeSpec[]
  /**
   * Parts applied globally, keyed by component. A value may be the raw part map or the result of
   * `defineQuasarParts`, so both `{ date: { header: { … } } }` and `{ date: defineQuasarParts(…) }`
   * are accepted.
   */
  parts?: Record<string, ComponentParts | QuasarPartsSpec>
  /** Recipe names applied globally, in addition to those a theme references. */
  recipes?: string[]
}

export function createCompositionPreflight(
  options: CompositionOptions
): Preflight {
  return {
    getCSS: () => {
      const blocks: string[] = []

      // Recipes first, then global parts: at equal specificity the later rule wins, so a part
      // written for this app overrides a bundle it also enabled.
      // A globally enabled recipe applies everywhere; one a theme references is emitted under
      // that theme's body class, so it only exists while the theme is active.
      for (const name of new Set(options.recipes ?? [])) {
        const recipe = recipeRegistry.get(name)
        if (!recipe) continue
        blocks.push(...rowsFromParts(recipe.parts).map(renderRow))
      }
      for (const theme of options.themes ?? []) {
        for (const name of new Set(theme.recipes ?? [])) {
          const recipe = recipeRegistry.get(name)
          if (!recipe) continue
          blocks.push(...rowsFromParts(recipe.parts, theme.name).map(renderRow))
        }
      }
      if (options.parts)
        blocks.push(
          ...rowsFromParts(normalizeParts(options.parts)).map(renderRow)
        )

      for (const theme of options.themes ?? []) {
        const css = renderTheme(theme)
        if (css) blocks.push(css)
      }
      return blocks.join('\n')
    }
  }
}

/** The options accept both shapes; the emitter wants `component -> parts`. */
function normalizeParts(
  parts: Record<string, ComponentParts | QuasarPartsSpec>
): Record<string, ComponentParts> {
  return Object.fromEntries(
    Object.entries(parts).map(([component, value]): [string, ComponentParts] =>
      isPartsSpec(value) ? [component, value.parts] : [component, value]
    )
  )
}
