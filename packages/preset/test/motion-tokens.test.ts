import { beforeAll, describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

let css = ''

beforeAll(async () => {
  const uno = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  css = (await uno.generate('q-field q-btn', { preflights: true })).css
})

const blocks = (selector: string): string[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors.split(',').some((part) => part.trim().endsWith(selector))
    )
    .map(([, , body]) => body)

describe('motion tokens', () => {
  it('reads the field float and border transitions through the duration token', () => {
    const label = blocks('.q-field__label').join('\n')
    expect(label).toContain('var(--q-duration-medium)')
    expect(label).not.toMatch(/transition:[^;]*0\.36s/)
    const outlined = blocks('.q-field--outlined .q-field__control:before').join(
      '\n'
    )
    expect(outlined).toContain('border-color var(--q-duration-medium)')
    expect(outlined).not.toContain('0.36s')
  })

  it('reads the button content fade through the duration token', () => {
    const content = blocks('.q-btn__content').join('\n')
    expect(content).toContain('opacity var(--q-duration-medium)')
    expect(content).not.toContain('opacity 0.3s')
  })
})
