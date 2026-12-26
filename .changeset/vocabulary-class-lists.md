---
'unocss-preset-quasar': patch
---

Re-pin the generated Quasar class vocabulary to the `quasar@2.36.0` source the package's `^2.34.0` peer range names, and teach the scraper the two shapes it could not read: multi-token class-list strings (`'q-footer q-layout__section--marginal '`, template prefixes like `` `q-page${…}` ``) and BEM member bases (`q-field--dense` implies `q-field`). Families now also carry the base class of the sibling Quasar components they import. Before this, a page mentioning only `<q-select>` (or `<q-footer>`, `<q-input>`, `<q-knob>`) emitted no `.q-field`/`.q-footer` rule in a fresh scan — every component page in the harness looked fine because other pages supplied the same rules, while a fresh dev load rendered a 39×24 select. Also drop the dead `.q-expansion-item__header` selectors (Quasar's header is a `.q-item`), so `audit-vocabulary` reports 0 unknown tokens, and drop a duplicate `.q-toggle.disabled` yield.
