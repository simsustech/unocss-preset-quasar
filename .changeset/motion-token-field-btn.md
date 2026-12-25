---
'unocss-preset-quasar': patch
---

Wire the field float/border transitions and the button content fade to
`var(--q-duration-medium)` so Raster's 120 ms motion token governs them instead of the reference
literals (0.36 s / 0.3 s). The parity gate now compares `0.3s` and `300ms` as the same duration.
