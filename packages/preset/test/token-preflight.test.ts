import { describe, it, expect } from 'vitest'
import { createTokenPreflight } from '../src/theme/preflight.js'
import { md3Style, md2Style } from '../src/theme/index.js'

const params = {
  colors: {
    light: { primary: '#6750a1' },
    dark: { primary: '#d0bcff' },
    quasar: {}
  },
  defaultStyle: md3Style,
  styles: [md3Style, md2Style]
} as any

describe('createTokenPreflight', () => {
  it('emits the default style tokens on body, not :root', () => {
    const css = createTokenPreflight(params).getCSS({} as any)
    // --q-btn-radius comes from the style token block (not shared colors),
    // so it must be scoped on body where runtime setThemeColors overrides apply
    expect(css).toMatch(/body\s*\{[^}]*--q-btn-radius/)
    expect(css).not.toMatch(/:root\s*\{[^}]*--q-btn-radius/)
  })

  it('emits shadow primitives on body', () => {
    const css = createTokenPreflight(params).getCSS({} as any)
    expect(css).toContain('--q-shadow-umbra')
    expect(css).toContain('--q-shadow-color: #000')
    expect(css).toContain('--q-dark-shadow-color: #fff')
  })

  it('emits dark color overrides on body.body--dark', () => {
    const css = createTokenPreflight(params).getCSS({} as any)
    expect(css).toMatch(/body\.body--dark(?:,\s*[^{]+)?\s*\{[^}]*--q-primary/)
  })

  it('does not restate pair-less default tokens on body.body--dark', () => {
    const css = createTokenPreflight({
      ...params,
      defaultStyle: md3Style,
      styles: [md3Style]
    }).getCSS({} as any)
    const darkBlocks = [
      ...css.matchAll(/body\.body--dark(?:,\s*[^{]+)?\s*\{([^}]*)\}/g)
    ]
    expect(darkBlocks.length).toBeGreaterThan(0)
    for (const [, body] of darkBlocks) {
      expect(body).not.toContain('--q-corner-extra-small')
    }
  })

  it('does not repeat a pair-less style token diff in dark mode', async () => {
    const { builtinStyles } = await import('../src/theme/index.js')
    const raster = builtinStyles.find((s) => s.name === 'raster')
    const css = createTokenPreflight({
      ...params,
      defaultStyle: builtinStyles[0],
      styles: [raster]
    }).getCSS({} as any)
    expect(css).toContain('--q-control-height: 28px;')
    const darkRaster = css.matchAll(
      /body\.body--dark\.quasar-style-raster\s*\{([^}]*)\}/g
    )
    for (const [, body] of darkRaster) {
      expect(body).not.toContain('--q-control-height')
    }
  })

  it('does not repeat shared dark colour blocks per style', () => {
    const css = createTokenPreflight({
      ...params,
      defaultStyle: md3Style,
      styles: [md3Style, md2Style]
    }).getCSS({} as any)
    expect(css).toMatch(/body\.body--dark(?:,\s*[^{]+)?\s*\{[^}]*--q-primary/)
    const colorBlocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
      ([, , body]) => body.includes('--q-primary: var(--dark-primary)')
    )
    expect(colorBlocks).toHaveLength(2)
    expect(colorBlocks[0][1]).toContain('body.body--dark.quasar-style-md2')
    expect(colorBlocks[1][1]).toContain('body.body--dark.quasar-style-md2 *')
    const styleDark = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
      ([, selectors]) =>
        /^body\.body--dark\.quasar-style-[a-z0-9]+$/.test(selectors.trim())
    )
    expect(styleDark.length).toBeGreaterThan(0)
    for (const [, , body] of styleDark) {
      expect(body).not.toMatch(/var\(--dark-/)
      expect(body).not.toMatch(/--q-(accent|positive|negative|dark-page):/)
    }
  })

  it('keeps a style dark twin in the dark selector', () => {
    const css = createTokenPreflight({
      ...params,
      defaultStyle: md3Style,
      styles: [md3Style, md2Style]
    }).getCSS({} as any)
    expect(css).toContain('--q-toggle-track-bg: rgba(0, 0, 0, 0.32);')
    const darkMd2 = [
      ...css.matchAll(/body\.body--dark\.quasar-style-md2\s*\{([^}]*)\}/g)
    ]
    expect(
      darkMd2.some(([, body]) =>
        body.includes('--q-toggle-track-bg: rgba(255, 255, 255, 0.3);')
      )
    ).toBe(true)
  })
})

describe('registered custom properties', () => {
  const css = createTokenPreflight(params).getCSS({} as any)

  // Unregistered, `var(--q-bg-opacity)` is an untyped token stream: a value
  // written as a number (an engine's own opacity token) or a missing one makes
  // the whole `color-mix()` invalid at computed-value time. Registration pins
  // the type and gives the fallback a valid initial value.
  it('registers the opacity pair as percentages that do not inherit', () => {
    for (const prop of ['--q-bg-opacity', '--q-text-opacity']) {
      expect(css).toContain(
        `@property ${prop} {\n  syntax: "<percentage>";\n  inherits: false;\n  initial-value: 100%;\n}`
      )
    }
  })

  // `--q-col-span` is only ever read through `calc(var(--q-col-span) / 12 * 100%)`.
  it('registers --q-col-span as an integer with the full-width initial', () => {
    expect(css).toContain(
      '@property --q-col-span {\n  syntax: "<integer>";\n  inherits: false;\n  initial-value: 12;\n}'
    )
  })
})

describe('builtinStyles', () => {
  it('lists every built-in style, so all body classes get overrides', async () => {
    // The list grew a fourth entry (raster) — the assertion names all four
    // rather than pinning a count, so a new style has to be added here too.
    const { builtinStyles } = await import('../src/theme/index.js')
    expect(builtinStyles.map((s) => s.name).sort()).toEqual(
      ['md2', 'md3', 'raster', 'unstyled'].sort()
    )
  })

  it('emits a raster token block scoped to its own body class', async () => {
    const { builtinStyles } = await import('../src/theme/index.js')
    const raster = builtinStyles.find((s) => s.name === 'raster')
    expect(raster).toBeDefined()
    // A distinct value, so the block is provably the raster entry's and not md3's.
    expect(raster.tokens.component.controlHeight).toBe('28px')
    const css = createTokenPreflight({
      ...params,
      defaultStyle: builtinStyles[0],
      styles: builtinStyles
    }).getCSS({} as any)
    expect(css).toMatch(
      /body\.quasar-style-raster\s*\{[^}]*--q-control-height:\s*28px/
    )
  })

  it('emits a body.quasar-style-unstyled override block', async () => {
    const { builtinStyles } = await import('../src/theme/index.js')
    const unstyled = builtinStyles.find((s) => s.name === 'unstyled')
    const css = createTokenPreflight({
      ...params,
      styles: builtinStyles
    }).getCSS({} as any)
    expect(unstyled).toBeDefined()
    expect(css).toMatch(
      /body\.quasar-style-unstyled\s*\{[^}]*--q-btn-bg:\s*transparent/
    )
  })
})

describe('dark brand aliases', () => {
  it('overrides --q-dark-page/--q-dark/--q-accent on body.body--dark', async () => {
    const { builtinStyles } = await import('../src/theme/index.js')
    const { generateColorTokens } = await import('../src/theme/colors.js')
    const colors = generateColorTokens('#6750a1')
    const css = createTokenPreflight({
      colors,
      defaultStyle: builtinStyles[0],
      styles: builtinStyles
    }).getCSS({} as any)
    expect(css).toMatch(
      /body\.body--dark(?:,\s*[^{]+)?\s*\{[^}]*--q-dark-page:\s*#[0-9a-f]{6}/i
    )
    // dark-page must differ from the light background (not resolve light)
    const lightBg = (colors.light as any).background
    expect(css).not.toMatch(
      new RegExp(
        `body\\.body--dark(?:,\\s*[^{]+)?\\s*\\{[^}]*--q-dark-page:\\s*${lightBg}`
      )
    )
  })
})
