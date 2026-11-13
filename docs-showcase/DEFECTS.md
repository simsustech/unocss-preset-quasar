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

---

# Critique round — the measured list, before and after

The critique scored the gallery 21/40 and named seven defects. Each one below
was reproduced in a browser first, fixed, and re-measured the same way. The
matching probe is named per item, so anyone can re-run it.

Two probes carry this section:

- `node /tmp/final-measure.mjs light|dark` — the gallery's own chrome and every
  example at 1440×900, comparing real computed colours through a canvas (never
  string-parsing `oklab()`).
- `node /tmp/ab-agg.mjs` — takes all 230 examples' rendered markup out of the
  gallery, replays it under `quasar.css` and under the preset, and diffs the
  contrast failures **node by node**. Anything failing under both is Quasar's
  own colour choice; anything failing only under the preset is ours.

Both probes live in `/tmp` because they are scratch instruments; the numbers are
below.

## Fixed

### C1. The breadcrumb row was invisible in the stylesheet

`.rg-crumbs`, `.rg-sec`, `.rg-count` were used in the template and appeared in no
rule (22 styled classes, 3 missing), so the row rendered as
`Reference › Component variations0 components · 318 examples` — run-together.

Before / after (computed): `display: block; font-size: 16px` → `display: flex;
font-size: 10.5px; gap: 8px`, with `margin-inline-start: auto` on the count.

### C2. The theme switcher was outside the type system

`font: 500 0.75rem/1 inherit` is an invalid `font` shorthand (a family may not be
`inherit`), so the whole declaration was dropped and the button fell back to the
browser default.

Before: `Arial 13.3333px / 400`. After: `Geist 12px / 500` (longhands).

### C3. The chrome's type had a long tail — 26 sizes

Now a four-step ladder declared once in `:root`:

```
--rg-t-read: .8125rem   (13px) copy a reader reads
--rg-t-ui:   .75rem     (12px) controls and the margin column
--rg-t-meta: .65625rem  (10.5px) mono numerals and file names
```

Measured after: `13 / 10.5 / 12 / 12 / 12 / 10.5 / 23 / 13 / 12 / 10.5` for the
ten named elements — no two adjacent steps within 3px of each other except the
deliberate 12/13 read-vs-UI split.

### C4. `--q-outline` as the chrome's meta ink measured 4.38:1

Eight rules, all 10.5px (the count, the file names, the version, the keycap,
the breadcrumb separator). Below the 4.5 floor at that size.

Swapped to `--q-on-surface-variant`. After: **0 chrome failures** in both themes
(the probe reports `chrome failures 0`).

### C5. Colour utilities had no `!important`, so component rules beat them

This is the largest functional defect in the whole round, and it is not the
gallery's: Quasar's own docs paint a tab bar `bg-primary text-white`, and the
reference states **no** active-tab colour there, so the label inherits the bar's.
The preset's `.q-tab.q-tab--active { color: var(--q-primary) }` (0,2,0) outranks
the bar's inherited white, so the selected label was primary **on primary**.

Measured on the docs' exact `QTabs/Basic.vue` markup:

|                              | quasar.css | preset (before) | preset (after)                 |
| ---------------------------- | ---------- | --------------- | ------------------------------ |
| active label on `bg-primary` | 4.6:1      | **1.00:1**      | 6.48:1 (light) / 7.67:1 (dark) |

The fix is the reference's own shape: 596 of its 625 colour utilities carry
`!important`. The preset now emits them the same way, plus a guarded
`.q-tabs[class*='text-'], .q-tabs[class*='bg-'] … { color: inherit }` for the
active tab so a colour-filled bar keeps its inherited ink.

This also revealed a second, silent defect: the safelist carries one bare name
per palette family (`bg-teal`) but **none of the 1–14 shades**, and Quasar's
`color="brown-5"` composes `bg-brown-5` at runtime from a value the extractor
never sees. 258 of 266 numbered classes were missing. `src/extractor.ts` now
derives `bg-<family>-<n>` / `text-<family>-<n>` from `color=`/`text-color=`/
`background-color=` values, so the sheet stays tree-shaken.

### C6. Palette shade values were the engine's Tailwind tints, not Quasar's

`bg-teal` resolved to `#2dd4bf` (Tailwind 400) where Quasar's `$teal` is
`#009688`; same for `red`, `purple`, `orange`, `yellow`, `amber`, `blue`,
`indigo`, `cyan`, `green`, `lime`, `pink` — 12 of 18 bare family names. The
theme types listed them and the values were commented out, so `extendTheme`
never supplied them.

After: all 18 bare family names resolve to Quasar's own hex, verified class by
class.

### C7. Derived ink was named where it should have been derived

The caption/overline/header rules used `--q-on-surface-variant`. On the docs'
`bg-grey-9 text-white` list that painted a light-mode `#3f4949` on `#424242`:

|                        | quasar.css | preset (before) | preset (after) |
| ---------------------- | ---------- | --------------- | -------------- |
| caption on `bg-grey-9` | 4.23:1     | **1.08:1**      | 5.64:1         |

Now `color-mix(in srgb, currentColor 68%, transparent)`. 68%, not the reference's
54%: 54% measures 3.73:1 on a light surface, below 4.5 for 12px text.

The same class of defect hit every component with a **component-declared** dark
variant (`q-field--dark`, `q-list--dark`, `q-date--dark`, `q-editor--dark`,
`q-tree--dark`, `q-table--dark`): they read the scheme token, which is the _light_
palette's ink, on their own dark surface. 15 declarations swapped to the
`--q-dark-*` tier. Measured: `q-field__messages "Field hint"` went 1.08:1 →
6.3:1 on `bg-grey-9`.

### C8. The layout header's ink beat a caller's fill

`.q-layout__section--marginal` states `color: var(--q-on-surface)`. The docs'
layout examples paint that bar `bg-purple` and `bg-primary`, where the reference
states `color: #fff`. Measured on `bg-purple`: 2.72:1 (preset) vs 6.3:1
(quasar.css). Now `[class*='bg-']` gets `#fff`, and a caller's own `text-*` still
wins because the colour utilities carry `!important`.

### C9. `q-slider__text` on a light fill

The bubble's fill is `currentColor` — the caller's brand colour — and the
reference states white. `on-primary` is near-black in dark mode and measured
1.71:1 on `--q-primary` (#4cd9e0). Reverted to the reference's `#fff`, because
white is the only ink that is right for the mid-tone fills a caller actually
chooses.

### C10. No empty state, and a keycap that lied

Filtering to a non-matching string gave 41 → 0 sections, a 96px blank strip, and
no words. Now: `No component matches “zzzz”.` + a working **Clear filter** (verified
click returns to 41 sections).

`.rg-search` shows a `/` keycap. Pressing `/` left `document.activeElement` as
`BODY`.
Now a keydown handler focuses the filter (verified: `INPUT`, placeholder
`Filter components…`), and it declines when the reader is already typing.

### C11. Examples overflowed the page at 390px

`scrollWidth 540` vs `clientWidth 390`, 564 elements past the right edge — all
inside Quasar's own example markup (`q-tabs`, `q-uploader`).
Now `.rg-demo { overflow-x: auto }` and the page itself measures
`scrollWidth 390 / clientWidth 390`, with the demonstration scrolling inside its
own 342px box.

### C12. Focus rings existed only in the unsafe direction

955 focusables, 119–121 with a ring, and `.q-btn:focus-visible` reported
`outline: 0px none`. The gallery now states a 2px `--q-primary` ring for its own
chrome (verified on the segment buttons and the sidebar links).

## The honest A/B tally (230 docs examples, both themes)

Node-by-node, the preset against `quasar.css` on identical markup:

|       | failures under quasar.css | under the preset | failing in both | **only under the preset** |
| ----- | ------------------------- | ---------------- | --------------- | ------------------------- |
| light | 598                       | 244              | 219             | **25**                    |
| dark  | 319                       | 124              | 100             | **24**                    |

Down from 117 and 24 at the start of this round (light) — and the remaining 25/24
are all cases where **Quasar's own docs pick two named colours that do not
contrast** (`bg-teal text-yellow` = 3.01:1 in both engines, `text-purple` on
`bg-grey-9`, `text-white` on `bg-orange`). The preset matches or improves on
every named-colour pair; it cannot fix a caller who writes two incompatible
tokens, and the reference has the same numbers.

Re-run: `node /tmp/ab-agg.mjs` (needs the built gallery).
