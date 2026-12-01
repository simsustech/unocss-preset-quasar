---
'unocss-preset-quasar': patch
---

Stop styling `q-stepper__line` as an element: it is a marker class.

Quasar puts `q-stepper__line` on **two** things in the same tab — the dot and the label
(`QStepper/src/components/stepper/StepHeader.js:190,217`):

```html
<div class="q-stepper__dot row flex-center q-stepper__line relative-position">
<div class="q-stepper__label q-stepper__line relative-position">…</div>
```

The preset gave that class a box of its own (`width: 2px`, `flex: 1`,
`background-color: var(--q-outline-variant)`, `margin-top: var(--q-space-xs)`). Two
consequences, both visible on oidc-interactions' password-change stepper at 603×243:

- **the label collapsed to 2px.** `flex: 1` is `1 1 0%`, so `flex-basis: 0%` beat the
  label's content width: "Vraag een eenmalig wachtwoord aan." wrapped one character per
  line inside a 2px-wide tinted bar. Measured on the harness: label **2px → 238.4px**
  with the rule removed, one line either way.
- **the dot lost its colour.** The `__line` rule is yielded after `__dot` at equal
  specificity, so its `background-color` replaced the dot's `currentColor`: the dots
  rendered `#cac4cf` (outline variant) instead of `#49454e` (on-surface), on both the
  active and the inactive step.

Neither quasar.css nor the reference bundle declares anything for the bare selector —
only `.q-stepper--horizontal .q-stepper__line { contain: layout }`, which the preset
already emits, and the `:before`/`:after` connectors, which hang off the dot and the
label and are untouched by this change. The rule now names the class and styles nothing,
the same shape as `q-breadcrumbs--last` and `q-item-type` before them, and
`test/stepper-marker-class.test.ts` holds that: no bare declarations, the horizontal
`contain` kept, and the dot still on `currentColor`.
