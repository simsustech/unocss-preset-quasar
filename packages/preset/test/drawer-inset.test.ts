import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

/**
 * A drawer's nested rows at a phone width.
 *
 * Quasar writes the nesting inset inline — `padding-left: 16 + level * 56px` on the row and on
 * every expansion container — so nothing in a stylesheet can win without `!important`. Measured in
 * SlimFact at 390x844 (drawer 300px): level 1 starts at 72px, level 2 at 128px, level 3 at 184px,
 * and with a 40px avatar plus a 40px caret the third level left its label four pixels. The operator's
 * screenshot shows "Instellingen" as a sliver and "Nummerreeksen" as "Nu…".
 *
 * The family added for that overrides the inline padding at a pitch per depth, in tokens. This test
 * pins the three properties that make it work: the media query covers phone widths only, each depth
 * overrides with `!important` (an inline style otherwise wins), and the depths nest so the deeper
 * rule is the more specific one.
 */

async function preflights(): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles: QuasarStyleEntries })]
  })
  const { css } = await gen.generate('', { preflights: true })
  return css
}

/** Every phone-width `@media` block, concatenated: the preset emits several families into the
 * same query (visibility, layout, item, drawer), so the drawer rules are not in the first one. */
function phoneBlocks(css: string): string {
  const out: string[] = []
  const opener = '@media (max-width: 599.98px){'
  let from = 0
  for (;;) {
    const start = css.indexOf(opener, from)
    if (start === -1) break
    let depth = 0
    let end = start + opener.length
    for (; end < css.length; end++) {
      if (css[end] === '{') depth++
      else if (css[end] === '}') {
        if (depth === 0) break
        depth--
      }
    }
    out.push(css.slice(start, end + 1))
    from = end + 1
  }
  expect(out.length, 'phone media blocks are emitted').toBeGreaterThan(0)
  return out.join('\n')
}

describe('drawer inset on a phone', () => {
  it('overrides the inline inset at one pitch per nesting level', async () => {
    const block = phoneBlocks(await preflights())

    expect(block).toContain(
      '.q-drawer .q-item,.q-drawer .q-expansion-item__header{padding-left:var(--q-drawer-inset-first)!important}'
    )
    expect(block).toContain(
      '.q-drawer .q-expansion-item__content .q-item,.q-drawer .q-expansion-item__content .q-expansion-item__header{padding-left:var(--q-drawer-inset-second)!important}'
    )
    expect(block).toContain(
      '.q-drawer .q-expansion-item__content .q-expansion-item__content .q-item,.q-drawer .q-expansion-item__content .q-expansion-item__content .q-expansion-item__header{padding-left:var(--q-drawer-inset-third)!important}'
    )
  })

  it('drops the avatar reserve on a row that has no avatar', async () => {
    expect(phoneBlocks(await preflights())).toContain(
      '.q-drawer .q-item__section--avatar:empty{min-width:0}'
    )
  })

  it('states a token per level, and the pitches are narrow enough for a 300px drawer', async () => {
    const css = await preflights()
    for (const token of [
      '--q-drawer-inset-first',
      '--q-drawer-inset-second',
      '--q-drawer-inset-third'
    ]) {
      expect(css, `${token} is declared`).toContain(`${token}:`)
    }
    // 40px + a 40px avatar + a 40px caret + 32px of item padding leaves ~148px of label.
    expect(css).toMatch(/--q-drawer-inset-third:\s*40px/)
    expect(css).toMatch(/--q-drawer-inset-first:\s*8px/)
  })

  it('leaves desktop alone: the family is inside the phone query only', async () => {
    const css = await preflights()
    const desktop = css.replace(
      /@media \(max-width: 599\.98px\)\{[\s\S]*?\}\}/g,
      ''
    )
    expect(desktop).not.toContain('--q-drawer-inset-first)!important')
  })
})
