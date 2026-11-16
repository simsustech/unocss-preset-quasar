# Raster

A style for screens a professional keeps on screen all day: tighter contours, a denser control, one accent, and depth that only appears when something floats. Raster names Geist for type and keeps Material's colour machinery — it is a change of measure and contour, not a new palette.

```ts
import { Raster } from 'unocss-preset-quasar/styles'

QuasarPreset({ styles: [Raster] }) // Raster is the baseline
// or, with an escape hatch:
QuasarPreset({ styles: [Raster, MaterialDesign3] })
setStyle('md3') // at runtime
```

## What defines it

| Aspect       | Raster                                                                                                       | MD3 (for comparison)         |
| ------------ | ------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| Radii        | 2 / 3 / 4 / 6 / 8 / 12px — the whole ladder is tighter                                                       | 4 … 28px, pill buttons       |
| Button       | `--q-radius-sm` (3px), no shadow, `text-transform: none`, 12.5px/500                                         | 28px pill, tonal fill        |
| Button box   | `--q-control-height: 28px` — the 48 dp floor stays, as the hit area (ADR-0008)                               | 48px visual, pill            |
| List row     | 30px one-line (26px dense), 10px gap between slots                                                           | 56px one-line                |
| Tabs         | a 2px underline, square ends                                                                                 | a full-height pill indicator |
| Elevation    | levels 0 and 1 draw **nothing**; 2–5 are soft, negative-spread shadows                                       | five tonal step vectors      |
| Field        | 28px box (48px, 44px dense, once a label is stacked), 1px border, 8px inline padding, 24px labeled clearance | 56px filled/outlined         |
| Type         | Geist 12–15px body, `Geist Mono` for the small label role                                                    | Roboto/Geist 14–16px body    |
| State layers | hover 4 %, focus 8 %, press 10 %, drag 12 %                                                                  | hover 8 %, press 12 %        |
| Motion       | 80 / 120 / 200 ms                                                                                            | 100 / 300 / 500 ms           |

## Depth is a contour, not a blur

Raster's first two elevation levels resolve to `none`. A card, an item, a button and a field sit on the surface and are separated by a 1px `--q-outline-variant` hairline; only an overlay — a menu, a dialog, a tooltip — lifts, and its shadow is a single soft pass (`0 4px 10px -6px rgba(0,0,0,.22)`), not a stack. No surface inside a list carries a shadow, because nothing inside a list is an overlay.

## The measure is the style

The visual control is 28px and the one-line row is 30px, so a dense toolbar or a data table fits about half again as many rows on the same screen. The floor that makes Quasar touch-friendly is not removed: `--q-control-height` keeps the 48 dp **hit area**, and the visual box shrinks inside it — the same split ADR-0008 made for every style, read here at its tightest.

28px is the box for a field with **no label**: one 15px/1.55 line (23.25px) and its border. A field that renders a label stacks two lines — the 18.75px label above the value — and no box that holds both can be 28px. Those fields take `--q-field-control-height-labeled`: **48px**, or **44px** dense, which keeps the label, the value and the floated label inside the control with no collision (measured: label 8–26.75, value 22.4–45.6, floated label 0.5–14.6). The rule reads `.q-field:has(.q-field__label)`, so a plain field whose label floats gets the taller box too — a label-less field keeps the 28px.

## Type: shipped with the style

Raster names Geist and Geist Mono, and it ships both: the latin subset, variable weight 100–900, SIL
OFL 1.1, in `fonts/` inside this package. Registering the style is therefore enough to get the typeface
the tokens name — no `<link>`, no second font package, and no silent fall back to `system-ui`.

`rasterFonts` chooses how the faces reach the browser:

```ts
QuasarPreset({ styles: [Raster] }) // 'asset' (default)
QuasarPreset({ styles: [Raster], rasterFonts: 'inline' }) // no copy step, +69 kB of sheet
QuasarPreset({ styles: [Raster], rasterFonts: 'none' }) // the app brings its own Geist
```

- **`'asset'`** states a `@font-face` per voice pointing at `rasterFontsBase` (`/fonts` by default).
  Copy the two files from `node_modules/unocss-preset-quasar/fonts/` into the app's public font
  directory once. This is the default because the emitted sheet has a size ratchet, and 69 kB of
  base64 counted against it.
- **`'inline'`** embeds the same files as data URIs: nothing to copy, and the sheet carries the
  bytes.
- **`'none'`** emits no faces; use it when the app already loads Geist itself.

The style also states the figures, because a back office reads numbers in columns:

```css
body.quasar-style-raster {
  font-variant-numeric: tabular-nums;
}
```

Geist's default digits are proportional — at 40px, `0` is 27px, `1` is 15px and `8` is 24px, so
`1111` measures 54px against `0000`'s 108px. With `tabular-nums` every digit is 24px and both strings
measure 96px. `slashed-zero` is deliberately _not_ set: the shipped subset has no `zero` feature, so the
declaration would be a promise the font does not keep (a rendered comparison at 120px is identical).

## Colour is still generated

Like MD2 and MD3, Raster ships no colour block: `sourceColor` drives the same tonal palette for every style, and Raster only consumes it differently (an outline reads `--q-on-surface`, a flat button takes the surface ink, a status chip reads its container role). The consequence is worth stating plainly: two status hues derived from `primaryContainer` and `tertiaryContainer` can land on the same cyan. A Raster app that needs `Paid`/`Open`/`Overdue` to be distinct owns that ramp in its own layer — a style may not fork the palette.

## When to use it

- A back-office, console or tool where the user reads tables, lists and forms for hours
- A design system built on contours and hairlines rather than elevation
- Any app that wants Material's semantics with a denser, quieter surface

## Where the values live

`Raster` in `src/styles/raster/index.ts` — a token entry with **no rules of its own**; every value is a token in `rasterStyle` (`src/theme/index.ts`). Nothing ships unless `Raster` is listed.

Related: [Styles overview](/styles/overview) · [Elevation](/core/elevation) · [Runtime Switching](/styles/scoping) · [Decisions](/architecture/decisions)
