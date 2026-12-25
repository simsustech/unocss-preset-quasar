---
'unocss-preset-quasar': patch
---

Add optional `displayTracking` and `headlineTracking` typography tokens. The date header's
headline small reads `var(--q-headline-tracking, 0.00735em)`, so a style can tune it without
editing the rule while MD2, MD3 and unstyled stay declaration-identical. Raster declares the
reference value today.
