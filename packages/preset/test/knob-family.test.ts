import { describe, expect, it } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * QKnob renders QCircularProgress as its root element: the DOM node carries
 * `q-circular-progress` classes, and the knob's width/height/svg sizing come
 * from that family, not from `.q-knob`. A page that mentions only `<q-knob>`
 * (in a fresh production scan or a dev server that has loaded no circular
 * progress page) must still get the circular-progress rules.
 */
describe('q-knob family includes its rendered root (circular-progress)', () => {
  it('emits the circular-progress geometry for a page that only mentions q-knob', async () => {
    const uno = await createGenerator({
      presets: [QuasarPreset({ styles: QuasarStyleEntries })]
    })
    const css = (
      await uno.generate('<q-knob :model-value="75" size="80px" />', {
        preflights: false
      })
    ).css
    expect(css).toMatch(/\.q-circular-progress\{[^}]*width:\s*1em/)
    expect(css).toMatch(/\.q-circular-progress\{[^}]*height:\s*1em/)
    expect(css).toMatch(/\.q-circular-progress__svg\{[^}]*width:\s*100%/)
  })
})
