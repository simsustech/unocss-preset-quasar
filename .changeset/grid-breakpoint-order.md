---
'unocss-preset-quasar': patch
---

Responsive `col-<breakpoint>-*` classes now cascade in breakpoint order. UnoCSS sorted their media parents lexicographically, so `@media (min-width: 1024px)` came before `@media (min-width: 600px)` and `col-sm-6` won at 1280px — a QTable in grid mode rendered every item at half width instead of a third. Each breakpoint variant now carries a `parentOrder` ranked by numeric min-width, so wider breakpoints emit later and win.
