import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import presetWind4 from '@unocss/preset-wind4'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * The palette must not take wind4's stepped ladders away. Named steps the two
 * share (`red`, `green`, `yellow`, …) are records of `50 … 950` in the engine's
 * theme; a bare `red: '#f44336'` spread over that record deleted them, so
 * `bg-red-500` emitted nothing — measured on a kennel picker whose ten rating
 * fills painted nine times nothing and once green.
 */
async function matched(tokens: string, compose: boolean) {
  const gen = await createGenerator({
    presets: compose
      ? [presetWind4(), QuasarPreset({ styles: QuasarStyleEntries })]
      : [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const r = await gen.generate(tokens, { preflights: false })
  return { matched: r.matched, css: r.css }
}

/** The declarations of the emitted rule whose selector is `needle`. */
function block(css: string, needle: string): string {
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[1].trim() === needle) return match[2]
  }
  return ''
}

describe('Palette steps survive a composed preset-wind4', () => {
  it('keeps the engine ladder for names Quasar also owns', async () => {
    const tokens = [
      'bg-red-500',
      'bg-red-600',
      'bg-orange-400',
      'bg-yellow-400',
      'bg-lime-400',
      'bg-green-500',
      'text-red-500'
    ].join(' ')
    const { matched: hit } = await matched(tokens, true)
    for (const token of tokens.split(' ')) {
      expect(hit.has(token), `${token} must resolve`).toBe(true)
    }
  })

  it('paints the engine step and the Quasar step with their own values', async () => {
    const { css } = await matched('bg-red-500 bg-red-8 bg-red', true)
    expect(block(css, '.bg-red-500')).toContain('rgb(239 68 68')
    expect(block(css, '.bg-red-8')).toContain('rgb(211 47 47')
    // The bare name stays Quasar's colour: `bg-red` composes with no step.
    expect(block(css, '.bg-red')).toContain('rgb(244 67 54')
  })

  it('keeps the palette for a standalone consumer', async () => {
    const { matched: hit } = await matched(
      'bg-red bg-red-8 text-positive',
      false
    )
    for (const token of ['bg-red', 'bg-red-8', 'text-positive']) {
      expect(hit.has(token), `${token} must resolve`).toBe(true)
    }
  })

  it('leaves a record the consumer brought itself untouched', async () => {
    const gen = await createGenerator({
      presets: [QuasarPreset({ styles: QuasarStyleEntries })],
      theme: { colors: { brand: { 500: '#123456' } } }
    })
    const r = await gen.generate('bg-brand-500 bg-brand-8', {
      preflights: false
    })
    // `brand` is the consumer's own name, so nothing of ours may be added to it.
    expect(r.matched.has('bg-brand-500'), 'bg-brand-500 must resolve').toBe(
      true
    )
    expect(
      r.matched.has('bg-brand-8'),
      'no Quasar step for a foreign name'
    ).toBe(false)
  })
})
