---
'unocss-preset-quasar': patch
---

Stack a labelled field that holds a checkbox, instead of floating its label over the box.

Quasar positions a field's label absolutely inside the control and centres the control's content, so a
checkbox inside a labelled field sat on top of the label. It is invisible in a wide field and obvious in
a narrow one: the shipped checkout line editor (`@modular-api/quasar-components`) puts "Prices incl. VAT"
in a field two of twenty-four columns wide, and it usually pulls the box up with an inline `-1em`
margin. Measured in SlimFact at 1440x900: label 110px of text in an 86px box, ellipsised to
"Prices incl…", and the checkbox drawn 21px through the label's second line
(`Screenshot_20261130_210101.png`).

Five declarations, in the `field` rules beside the existing `:has(.q-field__label)` height rules: the
label goes into flow and may wrap, the control grows under it (`height: auto` with
`--q-field-checkbox-control-min-height`), the control container stacks, and the checkbox's row reserves
`--q-field-checkbox-control-padding-top` — the space the consumer's own negative margin eats. A margin
override was rejected: it would need `!important` against the consumer's inline style, and it would break
a field that is genuinely dense on purpose. Both tokens are stated per style (`auto` / `1em` everywhere;
a style that wants a floor can set it). The fifth is `.q-checkbox { margin-top: 0; margin-bottom: 0 }`, which
quasar.css already states for this box and which the preset did not reproduce — found by diffing a
consumer's app-level bridge against the preset's rules, declaration by declaration.

A field without a label is untouched, and so is a label without a checkbox.

Verified in the consumer against the local package with no app-level CSS: label unclipped on its own
lines, checkbox top == label bottom (gap 0), field 56 -> 75-106px depending on how many lines the label
takes. Gates: `pnpm run build` exit 0, 499/499 tests (90 files) including the new
`field-checkbox-label.test.ts` (9 cases, and the label case fails when the rule is reverted),
`oxlint` and `oxfmt --check` clean. 509/509 after the margin case was added.
