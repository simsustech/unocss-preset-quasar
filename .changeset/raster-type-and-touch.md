---
"unocss-preset-quasar": minor
---

Raster: sharper type optics, visible state layers, and a measure for coarse pointers.

Three changes to the Raster style, none of them a restyle:

- **Type optics.** The display and headline roles keep a line box only a little taller
  than the type itself (`44px/1.04`, `26px/1.1`, `19px/1.18`), so large type reads as a
  second voice instead of body copy enlarged; titles and body keep their measured
  leading. The label voice opens where it used to sit at default spacing: the new
  optional `labelTracking` token (`0.035em` in Raster) is emitted as
  `--q-label-tracking` and read by the chip label, the table column header and the tab
  label, through a `var()` fallback that leaves MD2, MD3 and `unstyled` unchanged.
- **State layers.** Raster's hover/focus/press/drag tints move from 4/8/10/12 % to
  6/10/12/14 %: at 4 % a hover on a light surface lands inside the surface's own noise,
  and focus has to outrank hover at a glance.
- **Coarse pointers.** Under `@media (pointer: coarse)` the box grows — a 48px control
  and a 48px one-line row — while type, padding and alignment stay put, so a finger gets
  the shared 48dp target without the desktop measure being rendered at 130 %.

`--q-control-height` and `--q-item-min-height` remain the declared tokens; the media
override is emitted after the token block, at the same specificity, so every component
that composes the token follows the pointer.

Existing styles and the public API are unchanged: `labelTracking` is optional, and
nothing else was removed or renamed.
