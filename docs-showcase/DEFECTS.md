# Padding / margin fixes — measured, applied

Every item below was measured by rendering the **same** DOM twice: once with
`quasar/dist/quasar.css`, once with the preset's own sheet, then diffing box /
padding / margin / gap / font for every element. 33 distinct class×property pairs
differed; five were real defects. All five are fixed here, and the two that are
style-by-design are stated so nobody re-opens them.

Re-run: `node ref-diff.mjs` (diff), `node field-real.mjs` (field overlap),
`node spacing-audit.mjs` (collisions + undersized controls).

## Fixed

### 1. `.q-icon` had a 4px line box under an 18–24px glyph

`line-height: calc(var(--spacing) * 1)` = 0.25rem = **4px**. Measured: every
icon rendered `font-size 21.4375px / line-height 4px` → glyphs sat off-baseline
inside buttons, fields and list items (166 elements in the slice).
Now `line-height: 1`, which is what quasar.css states. The reference bundle emits
the spacing step, so this shows as one recorded parity divergence
(`icon: .q-icon|line-height`) rather than a silent fix.

### 2. `q-gutter-*` did nothing on a block container

The preset emitted `gap` only. Quasar's family is a **negative margin pair on the
container plus a positive margin on each child**, and that is what works on both a
flex row and a `display: block` container — which is what Quasar's own docs
examples use (`<div class="q-pa-md q-gutter-sm">`). Measured on a 3-checkbox
block: children at `y=18, 18, 18` (flush) where quasar.css puts `16, 85, 154`.
Now the reference's mechanism, emitted as logical properties
(`margin-block-start` / `margin-inline-start`) so the RTL sheet needs no twin.

### 3. A labelled field's label overlapped its value

`fieldLabeledPaddingTop: 20px` against Raster's 28px control. Measured across the
docs' 32 labelled fields: worst overlap **5px** with the preset, **2px** with
quasar.css. Raster's own label is 15px/18.75px starting at 18px, so 20px is not
enough clearance. Now **24px** — the value md3 uses and the one the audit measured
as clear. Only one field still overlaps by 1px, down from 5.

### 4. `.q-checkbox.reverse` had no rule at all

`Label on Left` put the label flush against its box: the preset only moved the
label's padding for the **dense** variant. Now a plain `.reverse` rule exists,
and the label's gap is a logical pair (`padding-inline-start` / `-end`) instead of
left/right, so it also mirrors correctly.

### 5. A checkbox drew a 18px box with no stated hit area

The box size is right (MD3's 18dp, and a test encodes it), but the control's
tappable height was just the text line. Now `padding-block` derives from
`--q-control-height` minus the box, with `min-height: var(--q-control-height)` —
density without shrinking the target below the ADR-0008 floor.

## Not defects (style by design, stated so they are not "fixed" later)

| Difference                               | Why it stays                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `q-btn` padding `2px 10px` vs `4px 16px` | Raster's 28px control _is_ the style                                                                    |
| `q-btn` font `12.5px` vs `14px`          | same                                                                                                    |
| `q-btn` width 200px on the first row     | the docs example sets `class="btn-fixed-width"` — that is that class doing its job                      |
| `q-field__native` height 22 vs 32        | follows from the 28px control                                                                           |
| `.q-tab > .q-focus-helper` inset to 80%  | deliberate: the state layer matches the tab's indicator pill, not the tab (documented in the tabs rule) |

## Gates after the fixes

    packages/preset: pnpm exec vitest run test/   -> 87 files / 483 tests pass
    node gallery-gate.mjs                         -> gallery gate passed (14/14)
    node spacing-audit.mjs                        -> 622 controls, 0 collisions
    git commit                                    -> under the repo hooks
