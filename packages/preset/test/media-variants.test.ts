import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

const md3 = QuasarStyleEntries.find((entry) => entry.name === 'md3')!
const cases: ReadonlyArray<[string, string]> = [
  ['coarse', '@media (pointer: coarse)'],
  ['reduced-motion', '@media (prefers-reduced-motion: reduce)'],
  ['contrast-more', '@media (prefers-contrast: more)'],
  ['forced-colors', '@media (forced-colors: active)']
]

describe('media variants', () => {
  it('wraps each utility in its media query', async () => {
    const gen = await createGenerator({
      presets: [QuasarPreset({ styles: [md3], preflights: false })]
    })
    const { css } = await gen.generate(
      cases.map(([name]) => `${name}:p-1`).join(' ')
    )
    for (const [name, query] of cases) {
      expect(css).toContain(`${query}{\n.${name}\\:p-1{`)
    }
  })

  it('leaves other utilities unwrapped', async () => {
    const gen = await createGenerator({
      presets: [QuasarPreset({ styles: [md3], preflights: false })]
    })
    const { css } = await gen.generate('p-1')
    expect(css).toContain('.p-1{padding:0.25rem;}')
  })
})
