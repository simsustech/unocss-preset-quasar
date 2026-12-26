---
'unocss-preset-quasar': patch
---

Outlined buttons draw their ring from the `--q-btn-outline-border` tokens again. The ring rule read that border shorthand as a `border-color`, an invalid value that left every style with `currentColor` (the label colour); it is now two tokens, `--q-btn-outline-border-width` and `--q-btn-outline-border-color`. Raster's ring reads `--q-outline` instead of `--q-outline-variant`, clearing the 3:1 non-text contrast on every surface.
