// Replace mode: drop the registry row, and only that row.
//
// `parts.badge.floating = { selectors: { '.q-badge--floating': { zIndex: 30 } },
// replace: ['.q-badge--floating'] }` means "forget the preset's
// `.q-badge--floating` row (cursor/top/right/position/z-index/isolation), then set
// z-index: 30". It used to emit `all: revert !important` on the selector, which
// reverts every property — including the `background-color: var(--q-primary)` that
// the element's own `.bg-primary` class contributes. A floating primary badge
// computed `rgba(0, 0, 0, 0)` in the harness (`QBadge.spec.ts:86`).
//
// The reset is now read from the preset's own rule for the selector
// (`src/rules/registry.ts`), property by property, and the explicit map form lets
// a caller name the properties itself when the defaults live in Quasar's
// stylesheet rather than in this preset.
import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import {
  QuasarPreset,
  QuasarStyleEntries,
  defineQuasarParts,
  defineQuasarTheme,
  defineRecipe
} from '../src/index.js'

async function cssFor(
  options: Parameters<typeof QuasarPreset>[0],
  tokens: string
): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries, ...options })]
  })
  const r = await gen.generate(tokens)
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

/** Declarations of one block, as `property: value` strings, in source order. */
function declarations(css: string, needle: string): string[] {
  const body = block(css, needle)
  if (body === '') return []
  return body
    .split(';')
    .map((one) => one.trim())
    .filter((one) => one !== '')
}

const floating = (replace: string[] | Record<string, string[]>) => ({
  badge: defineQuasarParts('badge', {
    floating: {
      selectors: { '.q-badge--floating': { zIndex: '30' } },
      replace
    }
  })
})

describe('replace mode, array form', () => {
  it('resets the properties the preset rule declares for the selector', async () => {
    const css = await cssFor(
      { parts: floating(['.q-badge--floating']) },
      'q-badge'
    )
    const decls = declarations(css, 'body .q-badge--floating')

    // badge/rules.ts, the `.q-badge--floating` yield.
    expect(decls).toEqual([
      'cursor:revert!important',
      'isolation:revert!important',
      'position:revert!important',
      'right:revert!important',
      'top:revert!important',
      // the row's own declaration, which therefore is not reset first
      'z-index:30!important'
    ])
  })

  it('never emits the blanket reset', async () => {
    const css = await cssFor(
      { parts: floating(['.q-badge--floating']) },
      'q-badge'
    )
    expect(block(css, 'body .q-badge--floating')).not.toContain('all:revert')
  })

  it('leaves properties the row does not declare alone', async () => {
    // The regression: `all: revert` also undid `.bg-primary`'s fill, so a
    // floating primary badge lost its background.
    const css = await cssFor(
      { parts: floating(['.q-badge--floating']) },
      'q-badge'
    )
    const decls = declarations(css, 'body .q-badge--floating')
    for (const property of [
      'background-color',
      'color',
      'display',
      'border-radius',
      'isolation'
    ]) {
      if (property === 'isolation') continue // the badge row does declare it
      expect(
        decls.some((one) => one.startsWith(`${property}:revert`)),
        `${property} must not be reset`
      ).toBe(false)
    }
  })

  it('applies a merge, not a reset, for a selector that is not listed', async () => {
    const css = await cssFor(
      {
        parts: {
          badge: {
            floating: {
              selectors: { '.q-badge--floating': { zIndex: '30' } },
              replace: ['.q-badge']
            }
          }
        }
      },
      'q-badge'
    )
    const decls = declarations(css, 'body .q-badge--floating')
    expect(decls.some((one) => one.includes(':revert'))).toBe(false)
    expect(decls).toEqual(['z-index:30'])
  })

  it('falls back to the blanket reset for a selector this preset does not model', async () => {
    // Nothing narrower is known for a row the preset never states, so "drop the
    // registry row" can only mean "drop everything" — documented behaviour, and
    // the reason the array form keeps working for existing callers.
    const css = await cssFor(
      {
        parts: {
          widget: {
            root: {
              selectors: { '.not-a-quasar-class': { opacity: '50%' } },
              replace: ['.not-a-quasar-class']
            }
          }
        }
      },
      'q-badge'
    )
    const decls = declarations(css, 'body .not-a-quasar-class')
    expect(decls[0]).toBe('all:revert!important')
    expect(decls).toContain('opacity:50%!important')
  })
})

describe('replace mode, explicit property list', () => {
  it('resets exactly the properties named', async () => {
    const css = await cssFor(
      { parts: floating({ '.q-badge--floating': ['position', 'top'] }) },
      'q-badge'
    )
    expect(declarations(css, 'body .q-badge--floating')).toEqual([
      'position:revert!important',
      'top:revert!important',
      'z-index:30!important'
    ])
  })

  it('kebab-cases a camelCase property name', async () => {
    const css = await cssFor(
      { parts: floating({ '.q-badge--floating': ['zIndex'] }) },
      'q-badge'
    )
    // `z-index` is the row's own declaration too, so only the row's value stays.
    expect(block(css, 'body .q-badge--floating')).toContain(
      'z-index:30!important'
    )
    expect(block(css, 'body .q-badge--floating')).not.toContain('zIndex')
  })

  it('does not reset a selector the map does not name', async () => {
    const css = await cssFor(
      {
        parts: {
          badge: {
            floating: {
              selectors: { '.q-badge--floating': { zIndex: '30' } },
              replace: {}
            }
          }
        }
      },
      'q-badge'
    )
    expect(block(css, 'body .q-badge--floating')).not.toContain('revert')
  })
})

describe('replace mode inside a recipe', () => {
  it('keeps the theme scope, so the reset only applies with the theme on', async () => {
    defineRecipe('replace-test-recipe', {
      parts: {
        badge: {
          floating: {
            selectors: { '.q-badge--floating': { zIndex: '30' } },
            replace: ['.q-badge--floating']
          }
        }
      }
    })
    const theme = defineQuasarTheme({
      name: 'replace-demo',
      recipes: ['replace-test-recipe']
    })
    const css = await cssFor({ themes: [theme] }, 'q-badge')
    const decls = declarations(
      css,
      'body.quasar-theme-replace-demo .q-badge--floating'
    )
    expect(decls).toContain('position:revert!important')
    expect(decls).toContain('z-index:30!important')
    expect(block(css, 'body .q-badge--floating')).toBe('')
  })
})
