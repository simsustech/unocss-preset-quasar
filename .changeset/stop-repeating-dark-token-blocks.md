---
'unocss-preset-quasar': patch
---

Keep pair-less token declarations out of `body.body--dark` and out of each style's dark selector, so
the sheet stops repeating identical token blocks in dark mode.
