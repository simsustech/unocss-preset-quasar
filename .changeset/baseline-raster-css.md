---
'unocss-preset-quasar': patch
---

A Raster baseline (`style: Raster`) now gets its touch measure, forced-colours contour roles and tabular figures. The style's own raw CSS was authored against `body.quasar-style-raster`, which only exists when Raster is a switchable entry, so the coarse-pointer 48px tokens and the system-palette override never matched in the single-style configuration.
