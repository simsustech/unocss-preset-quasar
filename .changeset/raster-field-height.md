---
'unocss-preset-quasar': patch
---

Make Raster's field box render at the measure the docs promise: **28px**, not the 56px / 40px it inherited from MD3.

The field control's height and the label's top position were literals in the component rules (`height: 56px`, `height: 40px` dense, `top: 18px`, `top: 10px`), so Raster's `--q-field-min-height: 28px` was emitted and read by nothing. They are now the per-style metrics `--q-field-control-height`, `--q-field-control-height-dense`, `--q-field-control-height-labeled`, `--q-field-control-height-labeled-dense`, `--q-field-label-top` and `--q-field-label-top-dense`, and the rules read the tokens. Every value for `MaterialDesign3`, `MaterialDesign2` and `Unstyled` is the literal it replaces, so those three styles render exactly what they rendered before — verified by measuring 64 field designs per style before and after: heights, label box, label ink, value box and value ink are all identical.

`--q-field-control-height` also replaces the `.q-field__marginal { height: 56px }` literal, so the icon
slot is the control's own box: in Raster the glyph sits inside a 28px field instead of hanging 11px
above it, and in the other three styles the token resolves to 56px, which is what they rendered.

**Affected: Raster only.** A label-less field's control is 28px in every design (standard, outlined, filled, standout), dense or not, floated or not. A field that renders a label stacks the 18.75px label above the value line, which no 28px box can hold, so it takes `--q-field-control-height-labeled`: 48px, 44px dense — the smallest box that keeps the label, the value and the floated label inside the control. The rule uses `:has(.q-field__label)` rather than `.q-field--labeled`, so a plain field whose label floats gets the taller box as well, and a growing textarea or auto-height select keeps `height: auto`.
