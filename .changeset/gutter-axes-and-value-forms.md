---
'unocss-preset-quasar': patch
---

Put the `q-gutter-x-*` / `q-gutter-y-*` axis classes on the same margin pair the
plain gutter uses, and register the three custom properties whose type is knowable.

`q-gutter-x-md` / `q-gutter-y-md` used to emit `column-gap` / `row-gap`. `gap`
applies to flex, grid and multi-column containers only, so on the `display: block`
container Quasar's own markup uses (`<div class="q-pa-md q-gutter-y-md">`) the
children stacked flush: measured in the harness at 16px container padding with
20px children, tops `0, 20, 40` where `quasar.css` puts `0, 36, 72`. They now
state `margin-inline-start: calc(var(--spacing) * -N)` on the container and the
positive counterpart on the children — the pair the plain `q-gutter-*` already
used, with the same `col` → `padding` split — so block containers and flex rows
both space correctly, and a flex row renders the spacing it rendered before.
The parity baseline's two `-x` `column-gap` rows are retired accordingly.

The value forms shrink (`calc(var(--spacing) * -N)` instead of
`calc(-1 * calc(var(--spacing) * N))`, `0` for `q-gutter-none`), and `@property`
now registers `--q-bg-opacity` / `--q-text-opacity` as `<percentage>` and
`--q-col-span` as `<integer>`, so a missing or mis-typed value falls back to
`100%` / `12` instead of invalidating the `color-mix()` or `calc()` that reads it.

`q-gutter-y-md` on a block container now spaces its children; `q-gutter-x-md`,
`q-gutter-y-md` on a flex row render as before. Nothing else changed: the plain
`q-gutter-*` and `q-col-gutter-*` rules, and every other emitted byte, are
untouched.
