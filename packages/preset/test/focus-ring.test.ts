import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  css = (await uno.generate('q-field q-btn q-focusable', { preflights: true }))
    .css
})

const blocks = (selector: string): string[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors.split(',').some((part) => part.trim().endsWith(selector))
    )
    .map(([, , body]) => body)

describe('Raster focus ring', () => {
  it('declares the ring tokens only on the raster style', () => {
    expect(css).toMatch(
      /body\.quasar-style-raster\s*\{[^}]*--q-focus-ring-width:\s*2px/
    )
    expect(css.match(/--q-focus-ring-width:/g)).toHaveLength(1)
  })

  it('draws the ring on q-focusable keyboard focus through the tokens', () => {
    const block = blocks('.q-focusable:focus-visible').join('\n')
    expect(block).toMatch(/outline-width:\s*var\(--q-focus-ring-width,\s*0px\)/)
    expect(block).toMatch(/outline-style:\s*solid/)
    expect(block).toMatch(
      /outline-color:\s*var\(--q-focus-ring-color,\s*var\(--q-primary\)\)/
    )
    expect(block).toMatch(
      /outline-offset:\s*var\(--q-focus-ring-offset,\s*2px\)/
    )
  })

  it('draws the ring around a focused field control', () => {
    const block = blocks(
      '.q-field:has(.q-field__native:focus-visible) .q-field__control'
    ).join('\n')
    expect(block).toMatch(/outline-width:\s*var\(--q-focus-ring-width,\s*0px\)/)
    expect(block).toMatch(/outline-style:\s*solid/)
  })
})
