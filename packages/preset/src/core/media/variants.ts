import type { Variant } from '@unocss/core'

/**
 * Media variants the nested `preset-mini` does not ship (`dark:` and `print:`
 * are its own). A variant returns `{ matcher, parent }` so the wrapper is an
 * at-rule around the utility the consumer wrote; a rule body cannot carry it.
 */
const MEDIA_PREFIXES: ReadonlyArray<[string, string]> = [
  ['coarse', '@media (pointer: coarse)'],
  ['reduced-motion', '@media (prefers-reduced-motion: reduce)'],
  ['contrast-more', '@media (prefers-contrast: more)'],
  ['forced-colors', '@media (forced-colors: active)']
]

export function mediaQueryVariants(): Variant[] {
  const variants = MEDIA_PREFIXES.map(([name, parent]) => ({
    name: `quasar-${name}`,
    match: (matcher: string) => {
      const prefix = `${name}:`
      if (!matcher.startsWith(prefix)) return undefined
      const rest = matcher.slice(prefix.length)
      if (!rest) return undefined
      return { matcher: rest, parent }
    }
  }))
  // SAFETY: `Variant` types `match` against its own generic matcher shape; this
  // matcher returns the documented `{ matcher, parent }` form at runtime.
  return variants as unknown as Variant[]
}
