import { rasterInlineFontFacesCss } from '../../generated/raster-fonts.js'

/** The files shipped in `fonts/` (latin subset, variable weight, SIL OFL 1.1). */
const faces = [
  { file: 'geist-latin-wght.woff2', family: 'Geist' },
  { file: 'geist-mono-latin-wght.woff2', family: 'Geist Mono' }
] as const

/**
 * Tabular figures: Geist's default digits are proportional (measured 40px:
 * `0` 27px, `1` 15px, `8` 24px), so a column of amounts does not line up
 * without this. With `tabular-nums` every digit is 24px and `1111` and `0000`
 * both measure 96px. `slashed-zero` was tried and dropped: the shipped subset
 * has no `zero` feature (rendered comparison at 120px is pixel-identical), so
 * claiming it would be a declaration the font does not honour.
 */
export const rasterNumeralsCss =
  'body.quasar-style-raster{font-variant-numeric:tabular-nums}'

/**
 * Raster's `@font-face` block.
 *
 * `'asset'` names the files beside the app's static assets — a `url()` and
 * nothing else in the sheet, at the cost of one copy step (see `fonts/README`).
 * `'inline'` embeds the same two woff2 as data URIs: no copy, +69 kB, which is
 * why it is not the default (the emitted sheet has a size ratchet).
 */
export function rasterFontFacesCss(
  mode: 'asset' | 'inline',
  base = '/fonts'
): string {
  if (mode === 'inline') return rasterInlineFontFacesCss
  return faces
    .map(
      ({ file, family }) =>
        `@font-face{font-family:'${family}';font-style:normal;font-weight:100 900;font-display:swap;src:url('${base}/${file}') format('woff2-variations')}`
    )
    .join('\n')
}
