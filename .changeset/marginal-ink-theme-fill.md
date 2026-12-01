---
'unocss-preset-quasar': patch
---

Keep a layout section's ink readable when the fill is a theme tint.

`.q-layout__section--marginal` defaults to a surface container, so its ink is the scheme's
on-surface. A caller that names a *brand* fill (`bg-purple`, `bg-primary`) needs the reference's
white instead — measured on the gallery: dark ink on `bg-purple` was 2.72:1 while quasar.css was
6.3:1. That rule fired for **any** class containing `bg-`, including the theme tier.

The component library paints a dialog's header with a light tint, `bg-$light-surface-container-high`.
Measured in SlimFact's "Wijzigen Bedrijf" dialog: header `#e7e8eb` carrying `#fff`, so the title read
as a faint smear on a pale bar. The white rule now skips the `bg-$` family, which is the only one that
names a surface rather than a colour; those keep the scheme ink. Every other named fill behaves as
before, and a caller's own `text-*` utility still wins because the colour utilities carry `!important`.
