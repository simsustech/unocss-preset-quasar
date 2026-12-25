---
'unocss-preset-quasar': patch
---

Keep pair-less token declarations out of `body.body--dark` and out of each style's dark selector, and
emit the shared dark colour blocks once with `body.body--dark` plus every style selector in one
selector list instead of repeating them per style. The md3+raster sheet drops to 90,366 B.
