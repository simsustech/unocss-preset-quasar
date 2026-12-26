---
'unocss-preset-quasar': patch
---

Re-pin the generated Quasar class vocabulary to the `quasar@2.28.0` source and teach the scraper the two shapes it could not read: multi-token class-list strings (`'q-footer q-layout__section--marginal '`, template prefixes like `` `q-page${…}` ``) and BEM member bases (`q-field--dense` implies `q-field`). Families now also carry the base class of the sibling Quasar components they import. Before this, a page mentioning only `<q-select>` (or `<q-footer>`, `<q-input>`, `<q-knob>`) emitted no `.q-field`/`.q-footer` rule in a fresh scan — every component page in the harness looked fine because other pages supplied the same rules, while a fresh dev load rendered a 39×24 select. Also drop a duplicate `.q-toggle.disabled` yield and assert the q-table carve-outs by specificity rather than emission order.
