---
'unocss-preset-quasar': patch
---

Keep pair-less token declarations out of `body.body--dark` and out of each style's dark selector, and
emit the shared dark colour blocks once with `body.body--dark` plus every style selector in one
selector list instead of repeating them per style. The base and descendant (`*`) selectors share one
declaration list too, so the shared dark blocks are emitted once rather than twice. The md3+raster
sheet drops below 90.4 kB.
