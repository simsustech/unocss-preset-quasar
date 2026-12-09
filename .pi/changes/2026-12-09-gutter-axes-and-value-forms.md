# Changes: gutter axes on the margin pair, and typed value forms (2026-12-09)

Implements options **B** and **E** of `.pi/research/modernization.md`, without the
options it rejected (C, D) or deferred (`@layer`, `@container`, `clamp()`, `:where()`).

## New files

| File | Description |
| ---- | ----------- |
| `.changeset/gutter-axes-and-value-forms.md` | Patch changeset for `unocss-preset-quasar` |
| `.pi/changes/2026-12-09-gutter-axes-and-value-forms.md` | This recap (`.pi/` is gitignored, force-added) |

## Modified files

| File | Lines | Description |
| ---- | ----- | ----------- |
| `packages/preset/src/core/grid/rules.ts` | +36/−10 | `q-gutter-*` value form folds the sign into one `calc` and states a literal `0` for `none`; `q-(col-)?gutter-x-*` / `-y-*` emit the same negative-container/positive-child margin pair as the plain rule instead of `column-gap`/`row-gap`. Header comment updated. |
| `packages/preset/src/theme/preflight.ts` | +40 | `renderPropertyRegistrations()` emits `@property` for `--q-bg-opacity`, `--q-text-opacity` (`<percentage>`, `inherits: false`, `100%`) and `--q-col-span` (`<integer>`, `inherits: false`, `12`), pushed in the token preflight. |
| `packages/preset/test/grid.test.ts` | +67/−20 | Asserts the folded negative value, the literal `0`, the `-x`/`-y` margin pair plus child companion on both axes, and the `col` → `padding` split. |
| `packages/preset/test/token-preflight.test.ts` | +23 | Asserts the three `@property` registrations in the emitted preflight. |
| `packages/preset/test/fixtures/parity-baseline.json` | +3/−1 | Regenerated with `node packages/preset/scripts/parity-report.mjs --update` (ADR 0019: never hand-edited). Adds `.q-gutter-x-sm|column-gap` and `.q-gutter-x-xs|column-gap` to `spacing.absent`; retires the stale `q-tree mismatch` row that the live report no longer shows. |
| `packages/docs/core/flex.md` | +23/−10 | The gutter table describes the margin pair for all four forms instead of `column-gap`/`row-gap`; the sentence that said the plain class "emits only the column gap" is gone. |

## Emitted CSS (before → after)

```css
/* before */
.q-gutter-md  { margin-block-start:calc(-1 * calc(var(--spacing) * 4)); margin-inline-start:calc(-1 * calc(var(--spacing) * 4)) }
.q-gutter-x-md{ column-gap:calc(var(--spacing) * 4) }
.q-gutter-y-md{ row-gap:calc(var(--spacing) * 4) }
.q-gutter-none{ margin-block-start:calc(-1 * calc(var(--spacing) * 0)); … }

/* after */
.q-gutter-md   { margin-block-start:calc(var(--spacing) * -4); margin-inline-start:calc(var(--spacing) * -4) }
.q-gutter-x-md { margin-inline-start:calc(var(--spacing) * -4) }
.q-gutter-x-md > * { margin-inline-start:calc(var(--spacing) * 4) }
.q-gutter-y-md { margin-block-start:calc(var(--spacing) * -4) }
.q-gutter-y-md > * { margin-block-start:calc(var(--spacing) * 4) }
.q-col-gutter-x-md > * { padding-inline-start:calc(var(--spacing) * 4) }
.q-gutter-none, .q-gutter-none > * { margin-block-start:0; margin-inline-start:0 }
```

## Gates

From the repo root: `pnpm run lint` 0, `pnpm run format:check` 0,
`pnpm run test` 0 (93 files / 515 tests), `pnpm run build` blocked by the sandbox
(exit 134, `execve` EACCES on `@typescript/typescript-linux-x64/lib/tsc`: the
repo share is mounted without exec, a shell script and node run fine, an ELF copy
of `/bin/true` in the repo does not). The same compiler, same `tsconfig.json`,
run from `/tmp` (`/tmp/tsgo-bin/tsgo -p tsconfig.json`) exits 0 and writes the
same `dist`.

## Parity baseline diff

```
spacing absent: +.q-gutter-x-sm|column-gap
spacing absent: +.q-gutter-x-xs|column-gap
tree mismatch:  -.q-tree--dark .q-tree__node-header-content|color
```

The two additions are the axis classes that stopped emitting `column-gap` (the
vendored wind4 reference emits it, so the gate records the divergence);
the removal is a ratchet entry the live report no longer produces — a stale
record from before a tree fix, not a new gap. Nothing else in the fixture moved.

## Harness (read-only; no source edit, no commit)

- `pnpm install` → 0 after each preset `dist` rebuild.
- `pnpm run test:build` (`vitrify build` CSR) → 0; the built
  `packages/app/dist/csr/assets/unocss-*.css` carries `.q-gutter-y-lg
  {margin-block-start:calc(var(--spacing) * -6)}` + `> * {…6}` and all three
  `@property` blocks.
- `npx playwright test tests/composites.spec.ts tests/review.spec.ts
  --grep "QBtn + QTooltip|review" --workers=1` → **9 passed**.
- Measured in Chromium against the harness dev server, before (HEAD `dist`)
  and after, `--spacing: 0.25rem`:

| probe | before | after |
| ----- | ------ | ----- |
| `q-gutter-y-md`, block, child tops | `0, 20, 40` (row-gap 16px, no effect) | `0, 36, 72` (margin −16 / child 16) |
| `q-col-gutter-md`, `row` + `col-4`, child lefts | `0, 128, 256` (padding 16) | identical |
| `q-gutter-y-lg`, block, live `/composites` `q-page` | row-gap 24px, children flush | margin −24 / child 24, `0, 44, 88` |
| `q-gutter-x-xs`, live `/review` row | column-gap 4px, child margin 0 | margin −4 / child 4 |
