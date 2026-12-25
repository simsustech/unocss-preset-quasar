---
'unocss-preset-quasar': patch
---

Raster now draws a 2 px `--q-primary` focus ring (2 px offset) on `:focus-visible` for focusable
controls and focused field boxes. The ring reads optional `focusRingWidth`, `focusRingColor` and
`focusRingOffset` component tokens; styles that leave them unset keep the existing 0 px outline
reset.
