// `q-stepper__line` is a marker Quasar puts on the dot AND the label, not an element
// (StepHeader.js:190,217). quasar.css and the reference declare nothing for the bare
// selector beyond the horizontal `contain`. The preset gave it width/flex/background/
// margin-top, and because it was yielded after `__dot` it replaced the dot's
// `currentColor`; its flex-basis also collapsed the horizontal label to 2px, so a
// sentence wrapped one character per line inside a tinted bar (oidc-interactions'
// "Vraag een eenmalig wachtwoord aan."). Measured on the harness: label 2px → 238.4px,
// dot background #cac4cf (outline) → #49454e (on-surface).
import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

async function cssFor(tokens: string): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const r = await gen.generate(tokens, { preflights: false })
  return r.css
}

/** Every rule whose selector is exactly this, in sheet order. */
function blocks(css: string, selector: string): string[] {
  const out: string[] = []
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = match[1].split(',').map((s) => s.trim())
    if (sels.includes(selector)) out.push(match[2].trim())
  }
  return out
}

describe('q-stepper__line stays a marker', () => {
  it('states no box of its own', async () => {
    const css = await cssFor('q-stepper')
    const own = blocks(css, '.q-stepper__line')
    // The element rule existed and set width/flex/background/margin-top. Only
    // the horizontal `contain` is a legitimate declaration for this class.
    expect(own, `unexpected bare declarations: ${JSON.stringify(own)}`).toEqual(
      []
    )
  })

  it('keeps its horizontal contain, which is the one real declaration', async () => {
    const css = await cssFor('q-stepper')
    const horizontal = blocks(css, '.q-stepper--horizontal .q-stepper__line')
    expect(horizontal.join('')).toContain('contain:layout')
  })

  it('leaves the dot on currentColor', async () => {
    const css = await cssFor('q-stepper')
    // A `background-color` on the shared marker class would override the dot's.
    for (const body of blocks(css, '.q-stepper__line')) {
      expect(body).not.toContain('background-color')
    }
    expect(blocks(css, '.q-stepper__dot').join('')).toContain(
      'background-color:currentColor'
    )
  })
})
