// Theme-scoped recipes: a recipe a theme references belongs to that theme.
//
// A recipe is "a named bundle of part overrides" (src/theme/composition.ts), and
// a theme references it by name (`recipes: ['glass-surfaces']`). The rows used to
// be emitted unscoped — `body .q-card { backdrop-filter: blur(14px) }` — so the
// glass-surfaces bundle applied with the theme *off*: the harness's
// `Showcase.spec.ts` measured the frosted filter on the "OFF" half of its
// before/after and the theme switch changed nothing.
//
// A recipe listed in the `recipes` option is a different altitude: it is meant to
// apply everywhere and stays unscoped. Both forms are asserted here, because the
// only difference between them is the scope.
import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import {
  QuasarPreset,
  QuasarStyleEntries,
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

/**
 * The declaration block that declares exactly `needle` as one of its selectors.
 *
 * Exact per selector, never a substring (same helper shape as
 * `tab-active.test.ts`): the sheet carries `.q-card` blocks from the preset's own
 * rules, from the token preflight and from a composition row, and a substring
 * match would answer with whichever came first.
 */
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

const glass = defineRecipe('theme-test-glass', {
  parts: {
    card: {
      root: {
        '.q-card': {
          backgroundColor: 'rgb(255 255 255 / 55%)',
          backdropFilter: 'blur(14px) saturate(140%)'
        }
      }
    }
  }
})

const badgeRecipe = defineRecipe('theme-test-badge', {
  parts: { badge: { root: { '.q-badge': { letterSpacing: '0.12em' } } } }
})

describe('a recipe a theme references', () => {
  it('is emitted inside the theme that names it, not on the bare body', async () => {
    const theme = defineQuasarTheme({
      name: 'glass-demo',
      extends: 'md3',
      recipes: ['theme-test-glass']
    })
    const css = await cssFor({ themes: [theme] }, 'q-card')

    const scoped = block(css, 'body.quasar-theme-glass-demo .q-card')
    expect(
      scoped,
      'a theme-referenced recipe must be scoped to the theme class'
    ).toContain('backdrop-filter:blur(14px)saturate(140%)')
    expect(scoped).toContain('background-color:rgb(255255255/55%)')

    expect(
      block(css, 'body .q-card'),
      'the same row must not exist outside the theme'
    ).toBe('')
  })

  it('uses the theme name kebab-cased, as the token block does', async () => {
    const theme = defineQuasarTheme({
      name: 'glassDemo',
      recipes: ['theme-test-glass']
    })
    const css = await cssFor({ themes: [theme] }, 'q-card')
    expect(block(css, 'body.quasar-theme-glass-demo .q-card')).toContain(
      'backdrop-filter'
    )
  })

  it('is emitted once per theme that references it', async () => {
    const first = defineQuasarTheme({
      name: 'alpha',
      recipes: ['theme-test-glass']
    })
    const second = defineQuasarTheme({
      name: 'beta',
      recipes: ['theme-test-glass']
    })
    const css = await cssFor({ themes: [first, second] }, 'q-card')

    expect(block(css, 'body.quasar-theme-alpha .q-card')).toContain(
      'backdrop-filter'
    )
    expect(block(css, 'body.quasar-theme-beta .q-card')).toContain(
      'backdrop-filter'
    )
  })

  it('ignores a name no recipe registered', async () => {
    const theme = defineQuasarTheme({
      name: 'broken',
      recipes: ['theme-test-not-registered']
    })
    const css = await cssFor({ themes: [theme] }, 'q-card')
    expect(css).not.toContain('quasar-theme-broken .')
  })
})

describe('a recipe enabled through the recipes option', () => {
  it('stays unscoped, so it applies with every theme off', async () => {
    const css = await cssFor({ recipes: ['theme-test-badge'] }, 'q-badge')
    expect(block(css, 'body .q-badge')).toContain('letter-spacing:0.12em')
  })

  it('is emitted both ways when a theme also references it', async () => {
    // The option is the global altitude and the theme list is the switchable one;
    // both are stated so neither consumer loses the bundle.
    const theme = defineQuasarTheme({
      name: 'badge-demo',
      recipes: ['theme-test-badge']
    })
    const css = await cssFor(
      { recipes: ['theme-test-badge'], themes: [theme] },
      'q-badge'
    )
    expect(block(css, 'body .q-badge')).toContain('letter-spacing:0.12em')
    expect(block(css, 'body.quasar-theme-badge-demo .q-badge')).toContain(
      'letter-spacing:0.12em'
    )
  })

  it('leaves an unreferenced recipe out entirely', async () => {
    defineRecipe('theme-test-unused', {
      parts: { card: { root: { '.q-card': { padding: '1px' } } } }
    })
    const css = await cssFor({}, 'q-card')
    expect(css).not.toContain('padding:1px')
  })
})
