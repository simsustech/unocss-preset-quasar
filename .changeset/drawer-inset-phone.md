---
'unocss-preset-quasar': patch
---

Make a nested drawer usable at a phone width.

Quasar writes the nesting inset **inline** on every row and expansion container
(`padding-left: 16 + level * 56px`), so nothing in a stylesheet can win without `!important`. Measured
in SlimFact at 390x844, drawer 300px: level 1 starts at 72px, level 2 at 128px, level 3 at 184px, and
with a 40px avatar plus a 40px caret the third level left its label **four pixels**. The operator's
screenshot shows the last row's label as a sliver and "Nummerreeksen" as "Nu…".

A phone-width family now overrides the inline inset at one pitch per depth — `--q-drawer-inset-first`
(8px), `-second` (24px), `-third` (40px), all stated per style — and drops the 56px avatar reserve on a
row that has no avatar. The depth selectors are what make it level-aware: CSS cannot read the inline
value it is overriding, so the rules restate it per nesting level rather than computing it. Deeper than
three levels stays at the third pitch instead of disappearing.

Desktop is untouched: the family lives inside `@media (max-width: 599.98px)`. Verified by reading the
emitted sheet: the override appears only in the phone block, each depth with `!important`, and a
`var()`-with-fallback form would not have worked here because the inline style outranks any declaration
without it.
