import type { QuasarStyleEntry } from '../index.js'
import { rasterStyle } from '../../theme/index.js'
import { rasterNumeralsCss } from './fonts.js'
import { rasterForcedColorsCss } from './forcedColors.js'
import { rasterTouchCss } from './touch.js'

/**
 * Raster: a style for screens a professional keeps on screen all day.
 *
 * Structure and colour are unchanged from md3 — the preset has one rule tree and
 * one palette authority — so this entry states only what makes Raster a style:
 * its contours, its measure, its two type voices, and the overlay rule that no
 * surface inside a list carries a shadow.
 *
 * What it deliberately does not own: the status hues. `Paid`/`Open` derived from
 * `primaryContainer`/`tertiaryContainer` came out the same cyan, so a Raster app
 * needs its own status ramp; that is a colour-layer question (see the plan),
 * not a token a style may fork.
 */
export const Raster: QuasarStyleEntry = {
  name: 'raster',
  tokens: rasterStyle.tokens,
  // The figures a back office reads by column: tabular widths and a slashed
  // zero. The faces themselves depend on `rasterFonts` (see `index.ts`).
  //
  // The second statement is the touch measure: the same style, at the box a
  // finger needs (see `touch.ts`); the third keeps its hairlines in forced colours.
  css: [rasterNumeralsCss, rasterTouchCss, rasterForcedColorsCss].join('\n')
}
