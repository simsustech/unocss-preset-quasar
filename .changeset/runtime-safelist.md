---
'unocss-preset-quasar': patch
---

Safelist the classes Quasar applies at runtime with no source mention: QTable's grid mode stamps `col-xs-12 col-sm-6 col-md-4 col-lg-3` on every item, and QTabs puts `scroll--mobile` on its strip. Without an entry UnoCSS emitted no rule, so a `grid` table stacked every item full width and the tabs lost their mobile horizontal scroll.
