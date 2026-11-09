import { symbols } from '@unocss/core'
import type { Rule } from '@unocss/core'
import * as componentModules from '../components/index.js'

/**
 * The properties the preset's own rules declare for a selector.
 *
 * Replace mode in the composition layer (`theme/composition.ts`) means "drop
 * the registry default row for this selector, then apply mine". Dropping it by
 * `all: revert` also drops declarations that were never part of that row — the
 * measured case is `.q-badge--floating`: the blanket reset reverted the
 * `background-color: var(--q-primary)` that the element's own `.bg-primary`
 * class contributes, so a floating badge computed `rgba(0, 0, 0, 0)`. The fix
 * is to revert the row's own properties one by one, which means the composition
 * layer has to know which properties those are.
 *
 * They are read from the rules themselves rather than kept in a second table:
 * every component rule is `[regex, handler]`, so the selector's class names give
 * the util token the matcher keys on, and the handler's yields give the
 * declarations. `.q-badge--floating` → token `q-badge` → the rule's
 * `--floating` yield → `cursor, top, right, position, z-index, isolation`.
 *
 * Limits, deliberately:
 *
 * - Only component rules are read. Core rules author selectors like `.body--dark`
 *   and are not part of a component's part table.
 * - The selector is matched *exactly* against a yield's resolved selector, so a
 *   descendant selector (`.q-tabs--vertical .q-tab__indicator`) is only found
 *   when the yield states it verbatim; a `[symbols.selector]` function that
 *   builds it from the util selector is replicated by calling that function, so
 *   those do resolve. A handler that needs a generator/theme the lookup does not
 *   have may throw — the rule is skipped and the selector falls back to the
 *   caller's own behaviour, never to a wrong property list.
 * - Results are cached per selector: the lookup runs at most once per selector
 *   per process.
 */

/** Rule exporters are narrowed from the component namespace exactly as in `src/index.ts`. */
const isRuleList = (value: unknown): value is Rule[] =>
  Array.isArray(value) &&
  value.every(
    (entry) =>
      typeof entry === 'string' ||
      (Array.isArray(entry) &&
        (entry[0] instanceof RegExp || typeof entry[0] === 'string'))
  )

const componentRuleTable: Rule[] = Object.entries(componentModules)
  .filter(([key]) => key.endsWith('Rules'))
  .flatMap(([, value]) => (isRuleList(value) ? value : []))

/** UnoCSS control keys are plain `$$symbol-*` strings at runtime (see `rules/merge.ts`). */
const CONTROL_KEY = '$$symbol-'
const SELECTOR_KEY = symbols.selector as unknown as string

/** A handler only ever reads `symbols` off the context for the rules this walks. */
const CONTEXT: unknown = { symbols }

const isIterable = (value: unknown): value is Iterable<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Iterable<unknown>)[Symbol.iterator] === 'function'

const isClassChar = (char: string) => /[A-Za-z0-9_-]/.test(char)

/** The class a selector targets: the last simple class in it. */
function subjectClass(selector: string): string | undefined {
  let subject: string | undefined
  for (
    let index = selector.indexOf('.');
    index !== -1;
    index = selector.indexOf('.', index + 1)
  ) {
    let end = index + 1
    while (end < selector.length && isClassChar(selector[end] as string))
      end += 1
    const name = selector.slice(index + 1, end)
    if (name !== '') subject = name
  }
  return subject
}

/**
 * The util tokens a class can come from: the class itself, and its BEM root
 * (`q-badge--floating` and `q-tab__indicator` are both yielded by the base
 * token's rule).
 */
function candidateTokens(name: string): string[] {
  const tokens = new Set<string>([name])
  tokens.add(name.split('--')[0] as string)
  tokens.add(name.split('__')[0] as string)
  tokens.add(name.split(/--|__/)[0] as string)
  return [...tokens].filter((token) => token !== '')
}

const cache = new Map<string, string[] | null>()

function collect(
  item: unknown,
  utilSelector: string,
  target: string,
  properties: Set<string>
): void {
  if (Array.isArray(item)) {
    for (const nested of item) collect(nested, utilSelector, target, properties)
    return
  }
  if (item === null || typeof item !== 'object') return
  const own = (item as Record<string, unknown>)[SELECTOR_KEY]
  const resolved =
    typeof own === 'function'
      ? (own as (s: string) => string)(utilSelector)
      : utilSelector
  if (!resolved.split(',').some((member) => member.trim() === target)) return
  for (const key of Object.keys(item)) {
    if (key.startsWith(CONTROL_KEY)) continue
    if ((item as Record<string, unknown>)[key] === undefined) continue
    properties.add(key)
  }
}

function derive(selector: string): string[] | undefined {
  const subject = subjectClass(selector)
  if (subject === undefined) return undefined
  const properties = new Set<string>()
  for (const rule of componentRuleTable) {
    if (!Array.isArray(rule) || !(rule[0] instanceof RegExp)) continue
    const [regex, handler] = rule
    if (typeof handler !== 'function') continue
    for (const token of candidateTokens(subject)) {
      const match = token.match(regex)
      if (!match) continue
      let produced: unknown
      try {
        produced = (handler as (m: RegExpMatchArray, c: unknown) => unknown)(
          match,
          CONTEXT
        )
      } catch {
        // A handler that needs a generator, theme or index the lookup does not
        // provide cannot state this row. Skipping is the safe answer: the caller
        // then keeps its own reset instead of reverting invented properties.
        continue
      }
      if (produced === undefined || produced === null) continue
      const utilSelector = `.${token}`
      if (isIterable(produced) && typeof produced !== 'string') {
        for (const item of produced)
          collect(item, utilSelector, selector, properties)
      } else {
        collect(produced, utilSelector, selector, properties)
      }
    }
  }
  return properties.size > 0 ? [...properties].sort() : undefined
}

/**
 * `selector` → the properties the preset's own rule states for it, or
 * `undefined` when no rule of this preset declares that selector.
 *
 * Property names are CSS as authored (`z-index`, `background-color`) except for
 * the camelCase the component rules use for multi-word properties, which come
 * back camelCased; `composition.ts` kebab-cases them when it renders.
 */
export function registryProperties(selector: string): string[] | undefined {
  const key = selector.trim()
  if (cache.has(key)) return cache.get(key) ?? undefined
  const derived = derive(key) ?? null
  cache.set(key, derived)
  return derived ?? undefined
}
