import { describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * `QItemLabel` names one fact on one line — the anatomy's `white-space: nowrap; overflow: hidden;
 * text-overflow: ellipsis`. Quasar's own `lines` prop (2 and up) then writes `-webkit-line-clamp`
 * inline, and the nowrap kept it from ever wrapping: a booking row's date range stayed a single
 * ellipsized line at 390px. The prose variant (`--wrap`) is the same escape for text that must not
 * be clamped at all.
 */
async function cssFor(tokens: string): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const r = await gen.generate(tokens, { preflights: false })
  return r.css
}

/** The declarations of the emitted rule whose selector contains `needle`. */
function block(css: string, needle: string): string {
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[1].includes(needle)) return match[2]
  }
  return ''
}

/** The declarations of the rules whose selector ends with `suffix` — `.q-item__label` itself, not
 *  the `--caption` or `+ .q-item__label` neighbours that share the prefix. */
function exactBlocks(css: string, suffix: string): string[] {
  const out: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const one of match[1].split(',')) {
      if (one.trim().endsWith(suffix)) out.push(match[2])
    }
  }
  return out
}

describe('A multi-line item label can wrap', () => {
  it('lets a label that carries Quasar’s clamp wrap', async () => {
    const css = await cssFor('q-item')
    expect(
      block(css, '[style*="-webkit-line-clamp"]'),
      'the clamp selector has to exist'
    ).toContain('white-space:normal')
  })

  it('ships a prose variant that neither clips nor clamps', async () => {
    const css = await cssFor('q-item')
    const wrap = block(css, '__label--wrap')
    expect(wrap).toContain('white-space:normal')
    expect(wrap).toContain('overflow:visible')
    expect(wrap).toContain('text-overflow:clip')
  })

  it('keeps the one-line default for a plain label', async () => {
    const css = await cssFor('q-item')
    const labels = exactBlocks(css, '__label')
    expect(labels.length, 'the anatomy emits q-item__label').toBeGreaterThan(0)
    expect(labels.join(' ')).toContain('white-space:nowrap')
  })
})
