# unocss-preset-quasar

## 0.10.0

### Minor Changes

- bc3d90c: Add `coarse:`, `reduced-motion:`, `contrast-more:` and `forced-colors:` media variants, wrapping a
  utility in its media query without a stylesheet.
- e4c3634: Raster: sharper type optics, visible state layers, and a measure for coarse pointers.

  Three changes to the Raster style, none of them a restyle:

  - **Type optics.** The display and headline roles keep a line box only a little taller
    than the type itself (`44px/1.04`, `26px/1.1`, `19px/1.18`), so large type reads as a
    second voice instead of body copy enlarged; titles and body keep their measured
    leading. The label voice opens where it used to sit at default spacing: the new
    optional `labelTracking` token (`0.035em` in Raster) is emitted as
    `--q-label-tracking` and read by the chip label, the table column header and the tab
    label, through a `var()` fallback that leaves MD2, MD3 and `unstyled` unchanged.
  - **State layers.** Raster's hover/focus/press/drag tints move from 4/8/10/12 % to
    6/10/12/14 %: at 4 % a hover on a light surface lands inside the surface's own noise,
    and focus has to outrank hover at a glance.
  - **Coarse pointers.** Under `@media (pointer: coarse)` the box grows — a 48px control
    and a 48px one-line row — while type, padding and alignment stay put, so a finger gets
    the shared 48dp target without the desktop measure being rendered at 130 %.

  `--q-control-height` and `--q-item-min-height` remain the declared tokens; the media
  override is emitted after the token block, at the same specificity, so every component
  that composes the token follows the pointer.

  Existing styles and the public API are unchanged: `labelTracking` is optional, and
  nothing else was removed or renamed.

- 8dc43dd: The package root now re-exports `Raster` alongside `MaterialDesign3`, `MaterialDesign2` and `Unstyled`, so a consumer importing style entries from the root can pick the same four styles as one importing from `unocss-preset-quasar/styles`.

### Patch Changes

- 921626e: A Raster baseline (`style: Raster`) now gets its touch measure, forced-colours contour roles and tabular figures. The style's own raw CSS was authored against `body.quasar-style-raster`, which only exists when Raster is a switchable entry, so the coarse-pointer 48px tokens and the system-palette override never matched in the single-style configuration.
- 7a68bc6: The file drop area (`.q-file__dnd`) draws its dashed drag-over ring again. The minifier had folded `outline: 1px dashed currentColor` into a malformed `outline-color` longhand without restating width and style, so `outline-style` stayed `none` and the ring never rendered; width (`1px`) and style (`dashed`) are now declared alongside it, as the uploader's drop area already did.
- 86b2adc: Responsive `col-<breakpoint>-*` classes now cascade in breakpoint order. UnoCSS sorted their media parents lexicographically, so `@media (min-width: 1024px)` came before `@media (min-width: 600px)` and `col-sm-6` won at 1280px — a QTable in grid mode rendered every item at half width instead of a third. Each breakpoint variant now carries a `parentOrder` ranked by numeric min-width, so wider breakpoints emit later and win.
- d5e0299: A `<q-knob>` sheet now carries the QCircularProgress family it renders. QKnob's root element is a `.q-circular-progress`, and its width, height and svg sizing live in that family's rules; scraping only QKnob's own files left the knob 0×0 on a fresh dev load or in an app that mentions no circular-progress class (`knob-family.test.ts`).
- b4b8233: Wire the field float/border transitions and the button content fade to
  `var(--q-duration-medium)` so Raster's 120 ms motion token governs them instead of the reference
  literals (0.36 s / 0.3 s). The parity gate now compares `0.3s` and `300ms` as the same duration.
- 893b6a1: Outlined buttons draw their ring from the `--q-btn-outline-border` tokens again. The ring rule read that border shorthand as a `border-color`, an invalid value that left every style with `currentColor` (the label colour); it is now two tokens, `--q-btn-outline-border-width` and `--q-btn-outline-border-color`. Raster's ring reads `--q-outline` instead of `--q-outline-variant`, clearing the 3:1 non-text contrast on every surface.
- 9846218: Raster: cover fields and chips with the coarse-pointer measure, and restate its contour roles under
  `forced-colors: active`.
- aa1dff1: Raster now draws a 2 px `--q-primary` focus ring (2 px offset) on `:focus-visible` for focusable
  controls and focused field boxes. The ring reads optional `focusRingWidth`, `focusRingColor` and
  `focusRingOffset` component tokens; styles that leave them unset keep the existing 0 px outline
  reset.
- c7e7b6f: Safelist the classes Quasar applies at runtime with no source mention: QTable's grid mode stamps `col-xs-12 col-sm-6 col-md-4 col-lg-3` on every item, and QTabs puts `scroll--mobile` on its strip. Without an entry UnoCSS emitted no rule, so a `grid` table stacked every item full width and the tabs lost their mobile horizontal scroll.
- 153ce9c: Keep pair-less token declarations out of `body.body--dark` and out of each style's dark selector, and
  emit the shared dark colour blocks once with `body.body--dark` plus every style selector in one
  selector list instead of repeating them per style. The base and descendant (`*`) selectors share one
  declaration list too, so the shared dark blocks are emitted once rather than twice. The md3+raster
  sheet drops below 90.4 kB.
- 032fb07: Add optional `displayTracking` and `headlineTracking` typography tokens. The date header's
  headline small reads `var(--q-headline-tracking, 0.00735em)`, so a style can tune it without
  editing the rule while MD2, MD3 and unstyled stay declaration-identical. Raster declares the
  reference value today.
- 61c7480: Responsive visibility (`lt-*`, `gt-*`, breakpoint classes) and orientation classes now emit as
  rules carrying `symbols.parent` media wrappers instead of pooled CSS text. Classes whose prefix is
  also an engine variant prefix (`sm-hide`, `md-hide`, `lg-hide`, `xl-hide`, `print-only`,
  `print-hide`) remain in the small preflight tail because variant matching strips those names before
  a rule matcher sees them.
- 73c08dc: Re-pin the generated Quasar class vocabulary to the `quasar@2.36.0` source the package's `^2.34.0` peer range names, and teach the scraper the two shapes it could not read: multi-token class-list strings (`'q-footer q-layout__section--marginal '`, template prefixes like `` `q-page${…}` ``) and BEM member bases (`q-field--dense` implies `q-field`). Families now also carry the base class of the sibling Quasar components they import. Before this, a page mentioning only `<q-select>` (or `<q-footer>`, `<q-input>`, `<q-knob>`) emitted no `.q-field`/`.q-footer` rule in a fresh scan — every component page in the harness looked fine because other pages supplied the same rules, while a fresh dev load rendered a 39×24 select. Also drop the dead `.q-expansion-item__header` selectors (Quasar's header is a `.q-item`), so `audit-vocabulary` reports 0 unknown tokens, and drop a duplicate `.q-toggle.disabled` yield.

## 0.9.3

### Patch Changes

- 60a73a3: Let an item label carry more than one line.

  The item anatomy ellipsizes every `.q-item__label` to one line. Quasar's own `lines` prop (2 and up)
  writes `-webkit-line-clamp` inline, which cannot wrap while `white-space: nowrap` stands, so a row
  that asked for more lines silently got one — a booking's date range stayed a single ellipsized line
  at 390px. A label carrying that clamp now wraps, and `q-item__label--wrap` is the variant for prose
  (a comment, a description) that must not be clamped at all. Plain labels keep the one-line default.

## 0.9.2

### Patch Changes

- 11e9c4c: Keep the engine's stepped colour ladders when a palette name is shared.

  `extendTheme` spread the bare Quasar names (`red: '#f44336'`, `green: …`) over the
  consumer's theme, which replaced `preset-wind4`'s record of steps for every name
  Quasar also owns. `bg-red-500`, `bg-green-400` and their neighbours then emitted
  no CSS at all while `bg-red-8` and `bg-emerald-600` kept working. A name the
  consumer holds as a record now gets one merged record — its own steps, the
  Quasar `1`–`14` steps and `DEFAULT` for the bare `bg-red` — so both ladders
  resolve and the bare colour stays Quasar's.

## 0.9.1

### Patch Changes

- 84c2424: Safelist the option group the Dialog plugin's `options` mode renders.

  `$q.dialog({ options })` builds a QOptionGroup inside Quasar's own JS
  (`DialogPluginComponent` → `getOptions`), and its `type` is `radio`, `checkbox` or
  `toggle` (Quasar's `Dialog.json`, `options.definition.type`). A dialog is a call,
  not a tag, so neither the group nor the control it holds appears in any source the
  extractor reads — and `pluginSafelistMap.Dialog` carried only `q-dialog`. The
  dialog's chrome rendered; its options did not.

  Measured in petboarding (2026-12-08, admin accounts table, "add role" dialog):
  four roles listed as unlabelled block text, no ring and no selected state. The
  built sheet carried `q-checkbox__inner` 22 times — from a template that names
  `<q-checkbox>` — and `q-radio__inner` zero times, though Quasar renders both from
  the same factory. `.invisible` was in the sheet, so the native input was hidden and
  the dialog was clickable but showed nothing: a 40×40 `.q-radio__inner` measured
  `width: 0`.

  With `q-option-group`, `q-radio`, `q-checkbox` and `q-toggle` on the Dialog
  plugin's map, the same markup emits `.q-radio__inner` as a 40×40 ring with its
  checked dot, and the group's inline layout. Four entries are enough: each base
  yields its whole family from the component's own rule (`.q-radio__inner`,
  `__inner--truthy`, `__bg`, `__label`, `__native`, `--dense`, `--dark`).

  Cost, for an app that declares `Dialog` and names none of these components:
  1.5 kB gzipped (12990 → 14536 B on the dialog sheet); in petboarding's app sheet
  335166 → 345674 B raw, 53248 → 54576 B gzipped. The same trade ADR 0021 took for
  the role utilities: the family is what `options.type` is documented to accept.

  Verified: `emission.test.ts` gained a case that fails before this change (all four
  selectors missing) and passes after; the full preset suite (93 files, 510 tests),
  `pnpm build`, `pnpm lint`, `pnpm format:check` clean; the parity report runs
  unchanged. Proved end to end by building petboarding against this preset locally:
  before/after screenshots of the same QOptionGroup markup in
  `.pi/evidence/role-add-dialog-unocss/` of that repository.

- 0a9b889: Stack a labelled field that holds a checkbox, instead of floating its label over the box.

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
  `--q-field-checkbox-control-padding-top` — the space the consumer's own negative margin eats. The fifth
  is the box's own `.q-checkbox { margin-top: 0; margin-bottom: 0 }`, which quasar.css already states for
  this box and which the preset did not reproduce — found by diffing a consumer's app-level bridge against
  the preset's rules, declaration by declaration.

  Both token and margin declarations have to be stated in a form the browser and the cascade accept, which
  the first cut got wrong twice. `--q-field-checkbox-control-min-height` is `56px` in every style: it was
  `auto`, and `auto` is not a value `min-height` takes, so the declaration was dropped and the control
  collapsed to `0` — measured in the consumer, field 106px with the box drawn 14px past its bottom edge.
  The margins carry `!important`, because the line editor sets `-1em` **inline** and an inline declaration
  beats any rule that is not important; stated plainly, the rule was emitted and lost, and the box kept
  `-14px`. Measured after both: `-14px -> 0px`, overflow `14 -> 0`, field grows to contain the box. A field
  whose box has no inline margin is unaffected, and the row's padding still supplies the space.

  A field without a label is untouched, and so is a label without a checkbox.

  Verified in the consumer against the local package with no app-level CSS: label unclipped on its own
  lines, checkbox top == label bottom (gap 0), field 56 -> 75-106px depending on how many lines the label
  takes. Gates: `pnpm run build` exit 0, 499/499 tests (90 files) including the new
  `field-checkbox-label.test.ts` (9 cases, and the label case fails when the rule is reverted),
  `oxlint` and `oxfmt --check` clean. 509/509 after the margin case was added.

- 0e5858f: Put the `q-gutter-x-*` / `q-gutter-y-*` axis classes on the same margin pair the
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

- d0fba76: Port `q-calendar`'s `.q-disabled-interval`, added by `@quasar/quasar-ui-qcalendar` 5.4.0.

  The 5.4 stylesheet states the interval inside `.q-calendar`: the disabled-date
  colour token with `!important` on the background, and `pointer-events: none`
  on its children. The colour and background are the tokens the preset already
  ships (`--q-calendar-disabled-date-color` / `-background`), so the rule reads
  them and the scheme flip covers the dark twin, which stays unported with the
  rest of the fast path.

  `test/app-extensions-coverage.test.ts` compiles the library's own stylesheet and
  requires every selector it produces to be emitted; it went red on the two
  missing selectors and is green with the port.

  The same refresh moves the preset's dependencies to `@unocss/*` 66.14 and
  `quasar` 2.36, `sass` 1.108.2, `vitest` 5.1.2, and the root's tooling to
  `oxfmt` 0.82 / `oxlint` 1.97 / `@commitlint/*` 21.3. oxfmt 0.82 formats
  Markdown, so the ADR and audit documents are reindented where a wrapped line
  continued at the left margin — text unchanged.

## 0.9.0

### Minor Changes

- 1e901f5: Add a fourth style entry, `Raster`: dense contours, Geist type, and depth only where something floats.

  Raster is a token entry, not a second rule tree — the same component rules read it, so listing it costs a token block and nothing else. What it changes is the measure and the contour. The visual control box drops from MD3's 48px to **28px** while `--q-control-height` keeps the 48 dp hit area, so a dense toolbar still has a touch target that meets the floor (ADR-0008) and a pointer user gets twice as many controls on the screen. A one-line list row is **30px** (26px dense) against MD3's 56px. The radius ladder is 2 / 3 / 4 / 6 / 8 / 12px, buttons lose their shadow and their uppercase label, tabs become a 2px underline instead of a pill, and motion tightens to 80 / 120 / 200 ms.

  Elevation is where Raster makes a rule rather than picking a number: **levels 0 and 1 draw nothing**. A card, an item, a button and a field are separated from the surface by a 1px `--q-outline-variant` hairline; only an overlay lifts, with a single soft shadow (`0 4px 10px -6px rgba(0,0,0,.22)`). Nothing inside a list carries a shadow, because nothing inside a list is an overlay.

  The type tokens name `Geist`, with `Geist Mono` for the small label role; the font files are the app's to load. Colour is unchanged: `sourceColor` drives the same tonal palette for every style, and Raster only reads it differently. The one consequence is stated in the docs rather than papered over — two status hues derived from `primaryContainer` and `tertiaryContainer` can land on the same cyan, so a Raster app that needs a distinct status ramp owns it in its own layer.

  ```ts
  import { Raster } from 'unocss-preset-quasar/styles'

  QuasarPreset({ styles: [Raster] }) // baseline
  QuasarPreset({ styles: [Raster, MaterialDesign3] }) // with a runtime escape hatch
  setStyle('md3')
  ```

  Proven against Quasar's own documentation examples: 41 component sections and 230 examples in `docs-showcase/gallery-app` render with `--q-btn-radius: 3px` and `Geist` as the drawn font, with no console error the bundle can cause, in both schemes. The preset defects that comparison exposed — `.q-icon` line-height, the `q-gutter-*` negative-margin mechanism in logical properties, `fieldLabeledPaddingTop`, `.q-checkbox.reverse`, the checkbox glyph box, colour-utility `!important`, 258 numbered palette classes and 18 bare Quasar family hexes — are fixed in this branch, not carried as known issues.

### Patch Changes

- 9c5525e: Make a nested drawer usable at a phone width.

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

- bfebdb2: Stack a labelled field that holds a checkbox, instead of floating its label over the box.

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

- 65eb9d3: Keep a layout section's ink readable when the fill is a theme tint.

  `.q-layout__section--marginal` defaults to a surface container, so its ink is the scheme's
  on-surface. A caller that names a _brand_ fill (`bg-purple`, `bg-primary`) needs the reference's
  white instead — measured on the gallery: dark ink on `bg-purple` was 2.72:1 while quasar.css was
  6.3:1. That rule fired for **any** class containing `bg-`, including the theme tier.

  The component library paints a dialog's header with a light tint, `bg-$light-surface-container-high`.
  Measured in SlimFact's "Wijzigen Bedrijf" dialog: header `#e7e8eb` carrying `#fff`, so the title read
  as a faint smear on a pale bar. The white rule now skips the `bg-$` family, which is the only one that
  names a surface rather than a colour; those keep the scheme ink. Every other named fill behaves as
  before, and a caller's own `text-*` utility still wins because the colour utilities carry `!important`.

- b2dbf9b: Make Raster's field box render at the measure the docs promise: **28px**, not the 56px / 40px it inherited from MD3.

  The field control's height and the label's top position were literals in the component rules (`height: 56px`, `height: 40px` dense, `top: 18px`, `top: 10px`), so Raster's `--q-field-min-height: 28px` was emitted and read by nothing. They are now the per-style metrics `--q-field-control-height`, `--q-field-control-height-dense`, `--q-field-control-height-labeled`, `--q-field-control-height-labeled-dense`, `--q-field-label-top` and `--q-field-label-top-dense`, and the rules read the tokens. Every value for `MaterialDesign3`, `MaterialDesign2` and `Unstyled` is the literal it replaces, so those three styles render exactly what they rendered before — verified by measuring 64 field designs per style before and after: heights, label box, label ink, value box and value ink are all identical.

  `--q-field-control-height` also replaces the `.q-field__marginal { height: 56px }` literal, so the icon
  slot is the control's own box: in Raster the glyph sits inside a 28px field instead of hanging 11px
  above it, and in the other three styles the token resolves to 56px, which is what they rendered.

  **Affected: Raster only.** A label-less field's control is 28px in every design (standard, outlined, filled, standout), dense or not, floated or not. A field that renders a label stacks the 18.75px label above the value line, which no 28px box can hold, so it takes `--q-field-control-height-labeled`: 48px, 44px dense — the smallest box that keeps the label, the value and the floated label inside the control. The rule uses `:has(.q-field__label)` rather than `.q-field--labeled`, so a plain field whose label floats gets the taller box as well, and a growing textarea or auto-height select keeps `height: auto`.

- ec05ec8: Stop styling `q-stepper__line` as an element: it is a marker class.

  Quasar puts `q-stepper__line` on **two** things in the same tab — the dot and the label
  (`QStepper/src/components/stepper/StepHeader.js:190,217`):

  ```html
  <div class="q-stepper__dot row flex-center q-stepper__line relative-position">
    <div class="q-stepper__label q-stepper__line relative-position">…</div>
  </div>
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

## 0.8.0

### Minor Changes

- 7ee7979: Stack an item's row when its trailing slot holds a control, on phones.

  The item anatomy gives the side section `flex: 0 1 auto` with no shrink on its
  content, and the main section `min-width: 0` with a `nowrap`, clipped label. A
  wide control in that slot therefore takes its full intrinsic width out of the
  row and the label keeps the remainder. Measured in petboarding's relation
  picker at a 360px viewport: a `q-rating` at `size="2em"` is 218px of a 342px
  row, leaving the label **76px of the 207px** its text needs — `name1 lastName1
  - name1 - Male`renders as`name1 las…`, and the stars beside it read as if they
    had replaced the name.

  Neither side can give: Quasar writes the rating's size inline (a stylesheet
  cannot shrink it without `!important`), and the label is `nowrap` by design.
  So below the phone breakpoint the row stacks instead — the label takes the
  row's full width and the control sits under it, left-aligned, at its own size:

  ```css
  @media (max-width: 599.98px) {
    .q-item:has(
      > .q-item__section--side :is(.q-rating, .q-toggle, .q-checkbox, .q-radio)
    ) {
      flex-direction: column;
      align-items: stretch;
      row-gap: 4px;
    }
    /* side: padding 0, min-width 0, flex-start — the first icon lines up with the label */
    /* label: white-space: normal; overflow: visible */
  }
  ```

  Scoped to the state controls — a rating, a toggle, a checkbox, a radio — not to
  every control. Those are the ones whose intrinsic width can exceed the row's
  spare space. A trailing **button** stays one line on purpose: it is one control
  wide (~72px with its label) and leaves the label 240 of 272px, so including
  `button` in the selector only restyled rows that were never squeezed. Measured on
  petboarding's pet card at 360px, `button` in the list turned each of its three
  section-header rows from **65px into 145px** and gained no legibility. A row whose
  side is a badge, an icon or an avatar is untouched for the same reason.
  The same 599.98px edge as the dialog's phone rules; the label measured 304px of
  304 at 360px and 356 of 356 at 412px after the change, with the rating still
  42px per star for the touch target.

## 0.7.4

### Patch Changes

- 4bd4a9d: Keep a popup off screen until the positioning engine places it, and state every individual transform inside `transform`.

  Two defects, one cause each — both reported from a client's staging deployment (Firefox/Safari plus a minified build):

  - `.q-position-engine` was missing the reference's `visibility: hidden`, the only guard that keeps a popup off screen until Quasar's JS positioning engine writes its placement. That engine is the one every browser without CSS anchor positioning gets, it retries on a 10ms timer while the popup still measures 0×0, and an unplaced popup paints at its _static_ position: inside a dialog the portal node lands in `.q-dialog.fixed-full.flex-center`, so a QSelect menu flashed in the middle of the screen before snapping under its field. The declaration is deliberately not `!important` — the reveal _is_ the engine's inline `visibility: visible`.
  - `rotate`/`scale`/`translate` were declared next to `transform` in the same rule. Lightning CSS (the CSS minifier in Vite 8 production builds) folds the pair in source order and drops the earlier declaration, so a production build lost the QCheckbox state layer's centring (the hover circle rendered 20px down-right of the box), the floating field label's 0.75 scale, and the indeterminate dash's rotation — while an unminified build composed the two instead, which doubled the QFab and QExpansionItem arrow rotations to 360° so they never turned.

  Every site now states one `transform`, as Quasar's own CSS does: the checkbox state layer is centred with half-size negative margins, the field-label float is `translateY(-40%) scale(0.75)`, the fab/expansion/indeterminate rotations live on `transform`, and the q-btn push press uses `transform` (which its `transition: transform` also animates).

  Guards: the parity ratchet records the individual properties it no longer requires (`checkbox` 3→4 gaps, `expansion-item` 0→1, `fab` 0→4, the field `transform` values), and `emission.test.ts` now runs Lightning CSS over the emitted sheet — the only seam that can see a declaration the build rewrites away, since the testing harness builds with `cssMinify: false`.

## 0.7.3

### Patch Changes

- eb319ae: Safelist the MD3 role classes, so a component's `color="error"` resolves to the token instead of silently painting the brand primary.

  Quasar takes a colour _name_ and applies the matching class at runtime: `color="error"` puts `text-error` on the element, and nothing in the consuming source ever says `text-error`. UnoCSS only emits candidates it can extract, so that class had **no rule**, the declaration fell back to the component's own variable, and a flat `q-btn` asked for `color="error"` painted `--q-primary` (measured in petboarding, 2026-10-14 — the same mechanism left an alert chip's teal glyph on a red fill). The palette block already carries its own family (`bg-negative`, `text-primary`, …); `md3TokenSafelist` is the role half of that contract, derived from the same list the colour rules use so the two cannot drift.

  The family is semantic rather than cartesian — a role joins as `text-` unless it is a pure fill (`surface*`, `background`, `inverse-surface`, `shadow`, `scrim`) and as `bg-` unless it is an ink (`on-*`), which is what `markdown-dark.test.ts` refuses by name.

  `md3Tokens` also moved into `core/colors/md3-tokens.ts`: it is not a rule list, so as a barrel export `emission.test.ts` counted it as a rule array `pickRules()` never sees.

  `markdown-dark.test.ts`'s surface-role assertion now anchors on the declaration — `background-color:var(--q-surface-container-low)` contains `color:var(--q-surface-container-low)`, so the legitimate `bg-surface-container-low` utility tripped a check whose own comment says it is about _text_ colour.

## 0.7.2

### Patch Changes

- e132532: Size a class icon to the reference's own glyph in a QTimeline dot, and give the
  entry title a typographic role.

  `.q-timeline__dot .q-icon` sizes a 31×38 slot and centres a 1em glyph through the
  icon font's `font-size`/`line-height`. A class icon — the mask glyph
  `presetIcons` gives Quasar — is the element itself, so `mask-size: 100% 100%`
  stretched it over the 30px circle and hid it. The class-icon case now carries the
  reference's `1em` glyph, centred on the circle in the same slot; the reference's
  own yield is untouched (ADR 0013/0019 — the parity ratchet owns it, the companion
  selector wins on specificity).

  `.q-timeline__title` also gained a role (`--q-title-small-*`): its size otherwise
  came from a global bare-`h6` block this preset does not emit, leaving the browser
  default 0.67em — a title smaller than its own subtitle.

## 0.7.1

### Patch Changes

- ee13e20: Return the shape Quasar's `iconMapFn` actually reads.

  `QIcon` resolves the function's result through `getMappedType`, which accepts
  `undefined` (parse the name), `{ icon }` (use that icon) or `{ cls, content }`.
  It does not accept a bare string: both `cls` and `content` come out `undefined`
  and the icon renders as an empty `<i class="q-icon">` with no class at all.

  `iconMapFn` returned a string, so **every icon drawn through it disappeared** —
  including the ones Quasar draws for its own components, starting with the
  `q-btn-dropdown` arrow. It now returns `{ icon }`; the internal mapping used to
  rewrite the icon set keeps the string form, where the string is what is wanted.

- 86006d8: fix(preset): paint QMarkdown dark-mode text with an on-surface role

  The ported `.body--dark .q-markdown` block mapped upstream's literal greys onto
  `--q-surface-container-low` (a **surface** role) for BODY TEXT, so in dark mode
  every heading, paragraph and list item resolved to `#1c1b1e` — the same colour
  as the page — and disappeared. The mirrored mistake put
  `--q-on-surface-variant` (`#cac4cf`, a light **text** role) behind inline code
  and the striped table rows. Text now uses `--q-on-surface` and the surfaces use
  `--q-surface-container-high`, so contrast survives a token flip. Guarded by
  `test/markdown-dark.test.ts`.

  Fixes BUG-085 (harness vision audit).

- e30d6e9: Stop painting the timeline dot, which drew a second shape over the marker and
  collapsed the connector line.

  `.q-timeline__dot` was given `height: 12px`, `border-radius: 50%` and
  `background-color: var(--q-primary)`. Reference Quasar's rule is only
  `position: absolute; top: 0; bottom: 0; width: 15px` — the dot is a transparent,
  full-height column, and the `::before` painted by the next rule is the visible
  marker.

  The extra background therefore rendered a flat ellipse on top of the marker
  (an entry with an icon showed a blob instead of a dot), and the fixed height
  became the containing block for `::after`, whose `top: 41px; bottom: 0`
  resolved to zero height — so the timeline lost its connecting line as well.

## 0.7.0

### Minor Changes

- bb365df: Provide a library-parameterised Quasar icon set so iconify icons resolve
  without the Material Icons font.

### Patch Changes

- 7075670: Keep the dark calendar's day numerals readable, and safelist `col-shrink`.

  The dark date calendar painted its in-month day buttons
  `--q-on-primary` on `--q-primary` — 1.10:1, i.e. invisible — instead of the
  intended `--q-on-surface`. The override was written as
  `.body--dark .q-date__calendar-item--in .q-btn--flat`, which merely _ties_ the
  plain `.body--dark .q-date__calendar-item--in .q-btn` rule and relied on being
  emitted last. UnoCSS merges rules with identical bodies, and the merged
  `color: var(--q-on-surface)` block — which also carries
  `.q-date__navigation .q-btn` and roughly ten unrelated selectors — lands early,
  while the plain on-primary rule lands later and wins. An existing test asserted
  the emission order, so it passed in isolation while the shipped bundle was
  broken. The override now carries a doubled class (`… .q-btn--flat.q-btn--flat`)
  and wins on specificity whatever order the merge produces; the test asserts that
  instead of the order.

  `col-shrink` joins the safelist beside `col`, `col-all`, `col-auto` and
  `col-grow`. `QTabs.js:173` and `QToolbarTitle.js:19` apply it at runtime when
  `shrink` is set, and no extractor signal names it, so its
  `/^col-shrink$/` rule never reached the sheet and a shrinking toolbar title kept
  its natural width. Same class of gap as the earlier `col` regression.

  `date` records two single-selector parity divergences for the doubled class.

- 0e85ae4: Stop the class-vocabulary generator inventing class names. Two scans fabricated
  vocabulary that Quasar never emits, and because `compose-safelist.mjs` treats
  every component-vocabulary entry as "the extractors supply it", each fake name
  silently deleted a real `src/safelist.ts` entry:

  - Sass nesting was expanded against every `.q-*` root a file mentions rather than
    the block each `&` sits in. `QTable.sass` mentions `.q-table`, `.q-markup-table`,
    `.q-separator`, `.q-field`, `.q-inner-loading`, `.q-linear-progress` and the
    `--dark`/`--loading` variants, so each of its ~38 `&__`/`&--` suffixes was
    multiplied against all of them — `q-separator__sort-icon`,
    `q-table--dark__card`, `q-field__progress`. The generator now tracks the
    enclosing block by indentation and expands `&` against the nearest selector.
  - Selector scanning read `.vue` SFCs whole, so Vue expressions parsed as CSS:
    `{{ scope.row.calories }}` and `scope.col.label` in Quasar's own table fixtures
    became the classes `calories`, `col`, `cols`, `key`, `label`, `name`, `page`.
    Only a `.vue` file's `<style>` blocks are scanned now.

  The fabricated names made `col` look extractor-supplied, so re-running the
  safelist composer dropped it and every QBtn label sat 9.6px high
  (`.q-btn__content` 43.125px → 24.0156px). The same accident had been supplying
  the flexgrid container `row`, which is now carried in the safelist with its
  `column`/`flex` siblings. The vocabulary shrank by ~3,000 fabricated entries,
  and `test/vocabulary-shape.test.ts` guards both scans against re-fabricating.

- bb365df: Make `quasarIconSet`'s `iconMapFn` idempotent: a value that is already an
  iconify class (`i-mdi-star` — Quasar hands back the rewritten set values and an
  explicit `i-mdi-*` prop through the same mapping) is returned unchanged instead
  of being double-prefixed to `i-mdi-i-mdi-star`. Preserve the icon set's own
  `name` identifier through the leaf rewrite too: QMediaPlayer resolves
  `$q.iconSet.name` against its `iconSetLoaders` table, which knows `mdi-v7`, not
  `i-mdi-v7`.
- 1d04d6e: Let QChatMessage's `bgColor` prop actually recolour the bubble, and reset
  q-message under `unstyled`.

  `QChatMessage` documents `bgColor`, which adds a `text-<color>` class; the bubble
  is meant to be filled from `currentColor`, so changing the colour changes the
  fill. The preset broke that chain: `.q-message-text` did set
  `background-color: currentColor`, but `--sent`/`--received` then overrode it with
  a hard `background-color` role token, so only the tail (which still reads
  `currentColor`) recoloured and `bgColor` was a no-op. Quasar's own
  `.q-message-text--sent { color: #e0e0e0 }` declares the colour and nothing else;
  the preset now matches, using the scheme tokens (`var(--q-on-primary)`,
  `var(--q-surface-container-high)`).

  `q-message` was also missing from the `unstyled` resets — with 63 other
  components present it was the one that stayed fully painted. The reset now
  neutralises the root and the `--sent`/`--received` members that carry the colour.

- bb365df: Float the label for native types (color, date, datetime-local, month, time,
  week, autofill — and file, which Quasar's own list omits) from the label side
  (`.q-field__label:has(+ …)`), the quasar.prod.css form. The previous
  native-side adjacency (`native + label`) could never match: Quasar renders the
  label before the control, so date/time/file labels stayed unfloated in the
  harness captures.
- b09b551: Safelist the bare `grey` palette utilities (`text-grey`, `bg-grey`). Quasar's
  `color="grey"` prop composes `text-grey` at runtime, and a palette class reaches
  the sheet only through the safelist: `grey-1` … `grey-14` were listed, the bare
  name was not, so `color="grey"` on a component rendered unstyled. `grey` is the
  only bare palette name that was missing — every other material name is listed,
  and `dark-page` is emitted by the preset's own colour rule.
- bb365df: Fix the clipped QDate month label: the nav arrows take the reference's 2.4em
  (24px) instead of the preset's 48dp dense-round floor, which had starved the
  month column (26px md3 / 0px md2 → `ctob`), and a `flat dense` button now takes
  `--dense`'s padding — UnoCSS emits the entries of one rule in selector order, so
  `--dense` sorted before `--flat` and inverted the reference's flat-before-dense
  order. Also emit the six transition phases for a transition family in a
  component's vocabulary, so QDate's runtime-composed month slide and label jump
  stop doubling the day numbers: the leaving grid took `-leave-active` but never
  `-leave-to`, so its `transform` stayed `none` and it painted on top of the
  entering grid.
- b09b551: Fix the oversized QEditor toolbar buttons: the toolbar's dense flat icon buttons
  took the preset's global 48dp button floor (and md2's 64px `.q-btn` min-width),
  so each rendered 20.6x48 (md3) / 64x48 (md2) and the wrapping toolbar grew to
  73px on desktop and 305px on a 390px phone. A component-scoped
  `.q-editor__toolbar .q-btn` carve-out restores the reference's `.q-btn--dense`
  metric (`min-height: 2em`, `min-width: auto`), leaving the 48dp floor intact
  everywhere else.
- 7440866: Make the `--square` prop actually square the component.

  `border-radius: 0` is declared by several components' square carve-outs, so
  UnoCSS merges them into one rule —
  `.q-btn-group--square,.q-field--square,.q-menu--square,…{border-radius:0}` —
  and places it wherever its own sort decides. In the app build that merged rule
  landed at offset 151011 while the base rules landed at 243361 and beyond. The
  carve-outs and their bases sit in the same layer at equal specificity, so the
  base's rounded token won: `square` rendered identical to `rounded` for
  `q-menu` (`border-radius` stayed `var(--q-corner-extra-small)`), `q-field`,
  `q-table`, `q-time`, `q-uploader`, `q-skeleton` and `q-btn-group`. Quasar's own
  CSS orders each carve-out after its base, so the intended result is a squared
  surface.

  The carve-outs now carry a doubled class (`.q-menu.q-menu--square`, 0-2-0) and
  therefore win wherever the merge lands, instead of depending on emission order.
  `test/square-carve-out.test.ts` asserts the property directly and fails if a
  carve-out is written in the unscoped form again. Four single-selector
  divergences (`.q-btn-group--square`, `.q-chip--square`, `.q-menu--square`,
  `.q-table--square`) are recorded in the parity baseline; `q-chip` keeps its
  reference root radius on purpose and squares its avatar instead.

- 2e7366e: Fix the QTable `square` and `flat` carve-outs (BUG-064, BUG-083). Both named a
  class the card element does not carry. The `square` carve-out expanded to
  `.q-table.q-table--square`, but the element is
  `.q-table__container … .q-table__card .q-table--square` with no bare `.q-table`,
  so the rule never matched anything. And `.q-table--flat` (0,1,0) only tied with
  `.q-table__card` (0,1,0), so the base won on UnoCSS's intra-layer emission
  order.

  Measured live on the SSG build: `.q-table__card` kept `border-radius: 4px` with
  `square=true`, and its default `box-shadow` with `flat=true` — `square` and
  `flat` rendered identical to defaults.

  The carve-outs now name the card — `.q-table__card.q-table--square`, and
  `.q-table--flat,.q-table__card.q-table--flat` (the bare selector is kept so the
  reference-parity ratchet still sees it) — so they match the real element and win
  on specificity rather than emission order. Verified live: `border-radius: 0px`
  with `square=true`, `box-shadow: none` with `flat=true`.

- 16bfc04: Take the test suite off the network, which removes its long-standing flake.

  The preset enables `@unocss/preset-web-fonts` by default, and that preset
  resolves its `@import` by fetching the font stylesheet while the generator is
  built. Every `createGenerator`/`QuasarPreset` call in the suite therefore made a
  real request to `fonts.bunny.net`, with a 3-attempt retry. Idle, the request
  landed quickly; under load (a build, a Playwright run, dev servers) it was
  starved and the surrounding spec hit `Test timed out in 30000ms`. The failing
  file differed every run, which made it read like parallel-worker isolation.

  `test/setup-network.ts` (registered via `setupFiles`) stubs font requests only.
  Measured at identical load — two busy cores — the pre-fix suite flaked in 2 of 4
  full runs; the stubbed suite passed 3 of 3 and 411/411 on an idle run.

- e82cf03: Fix three confirmed preset defects. The QUploader header painted white text on a
  transparent surface, so the header was invisible until a `color` prop was set;
  it now carries the primary surface (`background-color: var(--q-primary)`, the
  upstream QUploader rule) with the scheme-aware `--q-on-primary` text, and the
  unstyled entry neutralises it. Inline QOptionGroups laid their options out
  edge-to-edge, so a wrapped row's radio ring touched the previous label; the
  inline container now carries `column-gap`/`row-gap` from `--q-space-sm`. And
  md3's `--q-btn-flat-color: var(--q-primary)` made toolbar action icons invisible
  on a `bg-primary` bar; a `.q-toolbar .q-btn--flat` carve-out sets the flat
  colour to `currentColor` so the bar's foreground reaches its actions, leaving
  the global md3 text-button colour intact.

## 0.6.6

### Patch Changes

- d5716bd: fix(preset): align a `q-item` used as a select's value with the list icon column

  `QLanguageSelect` (through `@simsustech/quasar-components`' `LocaleSelect`
  `is-item` mode) renders its selected value as a `q-item` inside a `q-select`.
  That item therefore sat inside `.q-field__control`, whose inline padding and
  standard surface pushed its icon off the list column — `12 + 16px` where a
  plain `q-item`'s icon sits at `16px` — and painted a filled field behind the
  row, so the flag read as an input rather than a menu item.

  A select whose `.q-field__native` holds a `q-item` now drops the control's
  inline padding and background:

  ```css
  .q-select
    .q-field__control:has(
      > .q-field__control-container > .q-field__native > .q-item
    ) {
    padding-inline: 0;
    background-color: transparent;
  }
  ```

  Measured in petboarding's header menu (2026-10-06): the flag moved from
  `x: 1091` to `x: 1079`, matching the terms and privacy icons, and the control's
  fill went `rgb(227, 226, 230)` to transparent.

- 298eea4: fix(preset): keep `.q-link`'s colour off list items and breadcrumbs

  `.q-link` has carried `color: var(--q-primary)` since the link-colour change,
  so content links stop hand-pairing primary. But Quasar reuses `q-link` on
  **clickable `q-item`s** (`QItem.js`: `isClickable` -> `q-item--clickable q-link
  cursor-pointer`) and on every **breadcrumb element** (`QBreadcrumbsEl.js`), and
  neither is a link. Unscoped, the colour painted every drawer, dashboard and menu
  row primary where the list spec wants `on-surface`
  (`ListTokens.ItemLabelTextColor`), and flattened the breadcrumb roles.

  The colour is scoped to real links:

  ```css
  .q-link:not(.q-item):not(.q-breadcrumbs__el) {
    color: var(--q-primary);
  }
  ```

  The outline reset stays on every `.q-link`. List items keep their own roles —
  `.q-item` inherits (on-surface) and `.q-item--active` states primary — and the
  content `<router-link class="q-link">` / `<a class="q-link">` links are
  unchanged.

  Measured in petboarding's menu (2026-10-06): Terms/Privacy/Documentation labels
  went from `rgb(0, 105, 109)` (`--q-primary`) back to `rgb(25, 28, 28)`
  (`--q-on-surface`).

## 0.6.5

### Patch Changes

- 4f65656: fix(preset): stop the dark badge/date twins from collapsing coloured badges to primary

  `.q-badge` and `.q-date__event` each carried a `.body--dark` twin restating the base
  `background-color`. The twin exists in the reference bundle because the reference's base reads
  `var(--light-primary)` — a token that does **not** flip — so only the twin puts the badge on the
  dark primary. Ours reads `var(--q-primary)`, which the dark token block redefines, so the twin
  changed nothing for an uncoloured badge and cost the cascade everything for a coloured one: at
  (0,2,0) it outranked every `bg-*` utility (0,1,0), so in dark mode each status badge rendered
  primary. Measured in petboarding's dark sweep (2026-10-06): all five dots of the daycare status
  legend — approved green, canceled orange, pending grey, rejected red, standby yellow — came out
  `#4cd9df`, and the same collapse hit the pet chips, vaccination badges and agenda chips (13
  coloured QBadges across the app).

  Both twins are gone; the utilities win in dark exactly as they do in light (equal specificity,
  later in the sheet — `test/cascade-order.test.ts` guards it). The reference still carries the two
  selectors, so the divergence is recorded rather than hidden: `fixtures/parity-baseline.json` now
  lists `.body--dark .q-badge` under `badge.missing` and `.body--dark .q-date__event` under
  `date` with `target: 1`.

- 8c8b3f9: Pair a dark `bg-primary`/`bg-secondary`/`bg-accent` with its on-colour when the
  label asks for white.

  Quasar's `color="primary"` prop paints `bg-primary text-white` in one go. The
  brand tokens flip to light tints in dark mode, so that white label measured
  **1.71:1** on the fill (`#ffffff` on `#4cd9df`) — the 404 CTA and the pagination
  buttons in the 2026-10-06 layout audit. The preset now emits

  ```css
  .body--dark .bg-primary.text-white {
    color: var(--q-on-primary);
  }
  ```

  and the same for `secondary` (`--q-on-secondary`) and `accent`
  (`--q-on-tertiary`) — the pairing `.q-badge`, `.q-btn-toggle > .q-btn-item` and
  `.q-btn` (through `--q-btn-color`) already state, measured at 7.66:1. Light mode
  is untouched: white on `#00696d` is 6.48:1.

  Guarded by `packages/preset/test/colors.test.ts`.

- fc4892b: Emit the dark date-picker day colour after the rule it must beat.

  `.q-date__calendar-item--in .q-btn--flat` (day numbers → `--q-on-surface`) sat
  _before_ `.q-date__calendar-item--in .q-btn` (→ `--q-on-primary` + primary
  background) in the dark pass, while the light pass has them the other way round.
  Both selectors weigh (0,3,0), so the plain rule won: day numbers rendered in
  `--q-on-primary` — a dark teal in dark mode — and the primary background that was
  meant to fill the cell lost to Quasar's own unlayered
  `.q-btn--flat { background: transparent }`. Measured on `/availability` at
  1440×900: `#003739` text on the `#191c1c` surface, contrast 1.31:1, i.e. a
  calendar whose days are invisible in dark mode.

  The dark pass now mirrors the light pass for the day, month and year cells.
  Guarded by `packages/preset/test/date-time-dark.test.ts`.

- cc911f6: fix(preset): center dialogs in the viewport instead of a top-left 90vw box

  `.q-dialog__inner` carried `max-width: 90vw; max-height: 90vh` — a leftover from when the
  inner painted the dialog surface. Under Quasar's runtime `fixed-full` (`position: fixed;
  inset: 0`) the clamp is over-constrained: left/top win, so the centering box lands at
  (0, 0) at 90vw × 90vh and `flex-center` centres every card inside it. Measured on the
  plugin dialog at 546 × 1146: left gap 46px vs right gap 100px, top 401px vs bottom 515px
  (5vw / 5vh of drift); the ResponsiveDialog fixture measured 32px vs 160px at 1280. The
  reference bundle and stock Quasar state no size clamp on the inner — fitting belongs to
  the child (`max-width: 560px`, `max-height: calc(100vh - 48px)`) and the row-flex shrink.
  Dialogs now centre symmetrically (harness: plugin at 320/375/546, ResponsiveDialog at 1280) with the phone-fit guards still green.

- d56786e: fix(preset): give the plain gutter class its second axis back

  `q-gutter-md` / `q-col-gutter-md` emitted `column-gap` only. Quasar states the plain class on
  both axes (`.q-col-gutter-md` → `margin-left: -16px; margin-top: -16px` on the container plus
  `padding-left: 16px; padding-top: 16px` on every child), so the vertical half was missing: in a
  wrapping grid the items got a 16px channel sideways and **0px between rows** — pet cards in
  petboarding's pets grid touched vertically while sitting 16px apart horizontally (measured
  2026-10-06). The plain matcher now yields `column-gap` and `row-gap` together; `-x-`/`-y-` keep
  their single axis. The gap pair rather than the negative-margin pair because it preserves the
  current edge alignment: margins would bleed card backgrounds 16px outside the page padding.

- 8c8b3f9: Give `.q-link` the interactive colour, not just the outline reset.

  The reference leaves the colour to the consumer — its reset states
  `a { color: inherit }` — so a bare anchor with no classes fell through to the
  browser's `rgb(0, 0, 238)`. Six petboarding content links each hand-paired
  `text-$light-primary dark:text-$dark-primary` to work around it (2026-10-06
  audit: `/information`, `/availability`, `/account/{pets,bookings,daycare,contactpeople}`).

  `.q-link` now states `color: var(--q-primary)`. That role already flips per
  scheme, so one declaration covers both (6.5:1 in light, ~10:1 on the dark
  surface) and no `.body--dark` twin is needed. Pages can drop the token pairing
  and mark the anchor with the semantic class instead.

- 9297117: Remove the deprecated `Md3StyleEntry` / `Md2StyleEntry` / `UnstyledStyleEntry` aliases (use `MaterialDesign3` / `MaterialDesign2` / `Unstyled`), drop dead tooling and dev-only dependencies, and trim restating inline comments.

## 0.6.4

### Patch Changes

- 86e6625: fix(preset): fit the dialog plugin to a phone, and cover Quasar 2.34's group and sentinel classes

  Two mobile defects, one of them the homepage announcement dialog.

  **The dialog plugin no longer overflows a phone.** Quasar's Dialog plugin
  renders `.q-dialog-plugin` at a fixed `width: 400px`. Stock Quasar leaves the
  dialog inner as a plain row flex — the runtime classes are
  `… fixed-full flex-center` (QDialog.js) — so the 400px card's default
  `flex-shrink: 1` pulls it inside a 375px viewport. The preset had given the
  inner `flex-direction: column`, which moves the main axis to the vertical and
  removes that horizontal shrink: measured at 375×667 the card sat at `x: -31`
  (spilling 31px off the left edge; 56px at 320px), so a `$q.dialog({ title,
  message })` such as petboarding's urgent homepage announcement did not fit the
  screen. The inner is a row again, as stock renders it.

  **The button-group and infinite-scroll classes Quasar 2.34 applies now resolve.**
  2.34 moved the button group's corner collapse onto explicit
  `q-btn-group--horizontal` / `q-btn-group--vertical` classes (QBtnGroup applies
  one to every group) and split the infinite-scroll sentinel onto the edge it
  marks (`__sentinel--top/--bottom/--start/--end`). The preset only carried the
  2.31 selector shapes, so those runtime classes had no rule — the button-group
  page reported two unstyled classes against the DOM arbiter. Both shapes are now
  emitted: the 2.31 selectors stay for the recorded parity fixture, and the 2.34
  ones are added alongside (a vertical group previously had no corners at all).

  Also: `test/buttons-spec.test.ts`'s `block()` helper now finds a selector that
  UnoCSS folded into a comma-joined list with its `--horizontal` twin, and strips
  the `/* layer: … */` banner that otherwise became part of the selector text.

## 0.6.3

### Patch Changes

- 481dce1: fix(preset): keep QDate's day cell and year buttons square under the button floor

  A calendar day cell is a _date_, not an action button. Quasar's own
  `quasar.css` and the local reference bundle both size it `30x30` with a `50%`
  radius (a circle), and the year selector's buttons `60x30`. `width` and `height`
  lose to `min-width`/`min-height`, so the preset's button floor leaked into both
  boxes: `1ed9f77` raised `.q-btn` / `.q-btn--dense` `min-height` from the
  2em/2.572em of dist to `var(--q-control-height)` (48px), and md2's `.q-btn`
  carries `min-width: var(--q-btn-min-width)` (64px) for its spec's 64dp action
  buttons. The day cell therefore rendered `30x48` in md3 (a tall ellipse) and
  `64x48` in md2, and the year button `60x48` — reported as an oval today ring in
  petboarding.

  `date/rules.ts` now restates the square on the component's own rules — day cell
  `min-width`/`min-height: 30px`, year button `min-width: 60px; min-height: 30px` —
  so neither floor reaches a date selector. `30x30` is Quasar's and the reference's
  own value (kept where previous commits pinned it as "Quasar's own"), not a
  Material date-picker redline: the component reproduces Quasar's geometry, and the
  fix only restores what the 48dp raise broke.

  Guarded by `test/date-cell-shape.test.ts` and, in the consumer's configuration,
  `quasar-testing-harness/tests/date-cell-shape.spec.ts` (day cell and year button
  in md3, md2 and unstyled).

## 0.6.2

### Patch Changes

- 28053da: fix(theme): `setThemeColors` restates the semantic `--q-*` tokens so a runtime theme reaches components

  The token preflight states `--q-*` as literals, so `setThemeColors()` writing only
  the `--light-*` / `--dark-*` primitives left every component on the build-time
  palette: a runtime source color (the `themeColors` option, a runtime
  `setThemeColors(...)` call) never appeared, and the default scheme always won.

  `setThemeColors` now also emits the semantic tier into one injected stylesheet:
  the light roles on `:root` and the dark roles scoped to `body.body--dark` — an
  inline value on `document.body` cannot be conditional on the dark body class.
  The `--light-*` / `--dark-*` / scalar primitives are still written, unchanged.

## 0.6.1

### Patch Changes

- a271681: fix(preset): render QCheckbox's check, state layer and icon mode correctly

  Four defects in `components/checkbox/rules.ts`, found by screenshot and
  computed-style probes against `/q-checkbox` in the harness:

  - **The indeterminate dash painted over the check.** The AUD-024 fold dropped
    the reference's `transform: rotate(-280deg) scale(0)` down to `rotate`, so the
    dash stayed visible at its intrinsic 3.9×9.6px in the truthy _and_ the falsy
    state. `scale(0)` is restored as the hidden default; the `--indet` state yield
    cancels it with `transform: scale(1)`.
  - **The glyph box sat 2px up-left**, clipping the strokes into the border: the
    full-cover rule reset `top/left/width/height/border` but not the reference
    inset's own `margin: -2px`.
  - **The hover/focus state layer anchored on the control's top-left corner**
    instead of its centre: the hover yield re-declared the reference's
    `top/left/right/bottom: 0`, which combined with the base 40dp width and
    `translate: -50% -50%` threw the 48px circle off the inner. Hover now only
    scales the base layer, as `:focus`/`:focus-visible` already did.
  - **Icon mode (`checkedIcon`/`uncheckedIcon`) rendered a 24px glyph** inside the
    18px box, over the label: `.q-checkbox__icon`'s 0.5em lost to
    `.q-icon { font-size: var(--q-comp-icon) }`, emitted later at the same (0,1,0)
    specificity. The size now also ships component-scoped
    (`.q-checkbox .q-checkbox__icon`); the reference's single-class rule stays for
    the parity ratchet.

  Why a component icon needs the scoped selector, and why both yields exist, is
  recorded in ADR 0013.

  Guarded in the harness by `tests/rewrite-comprehensive.spec.ts` (indeterminate
  dash, glyph centring, hover centring, icon size, plus the screenshot baseline
  `q-checkbox-md3.png`) and by `tests/spec-conformance.spec.ts` (AUD-029).

- e6cb045: fix(preset): let the overlay drawer win the stack against both marginals

  `.q-drawer--on-top` moves from `z-index: 1500` to **3000** and
  `.q-drawer__backdrop` from `1499` to **2999** (`!important` kept) — the values
  `quasar.css` already uses, below the dialog tier (6000).

  The drawer's box spans the full viewport height (`Md3Layout` lays its shell out
  as `view="lHh Lpr lFf"`, so Quasar skips the `top` offset it gives a drawer
  outside the header row), so at 1500 both marginals painted over it: the app bar
  covered the drawer's own close button and the fixed bottom nav covered its last
  nav item — neither visible to the pointer nor tappable on a phone.

  What is deliberately _not_ taken from the reference bundle is its 7000, which
  sits above `.q-dialog`; that is the half consumers had to patch out.

  Recorded in ADR 0007 (amended) and guarded by
  `drawer-backdrop.test.ts` ("outranks the app bar and the bottom nav, and stays
  under dialogs") plus `tests/md3-layout.spec.ts` in the harness.

- 143a2ee: fix(preset): stop hiding placeholders unconditionally, emit the q-placeholder restore

  `field/rules.ts` emitted `.q-field__native::placeholder` and
  `.q-field__input::placeholder { color: transparent }` with no condition — both
  `.q-field--labeled:not(.q-field--float)`. Probed on the harness fixture on
  2026-10-05: a `DateInput` segment input and a stock `q-input`'s native both
  computed `rgba(0, 0, 0, 0)` for `::placeholder` — the two extras matched them
  unconditionally (petboarding's `PetForm` is where it was first reported).

  The restore that was meant to balance them, `.q-placeholder::placeholder {
  color: inherit; opacity: 0.7 }`, sat in `core/helpers/rules.ts` behind a
  `/^q-placeholder::placeholder$/` matcher that can never fire — no extractor
  output or safelist entry produces a literal `::` candidate (the same defect
  family as `dead-matchers.test.ts`, which scans bare regex literals and misses
  matchers wrapped in `rule(…)`).

  Both unconditional extras are deleted and the restore is re-emitted from the
  `q-field` rule family via `symbols.selector`, keyed on the producible base.
  Recorded in ADR 0010; guarded by
  `quasar-testing-harness/tests/date-input-placeholder.spec.ts`.

- e328394: fix(preset): drop the invented `display: flex` from `.q-card`

  Stock Quasar 2.34 states no `display` for `.q-card`
  (`quasar/dist/quasar.css`, `.q-card` block) and neither does the reference
  bundle. The flex made every `q-card__section` a flex item, whose used size is
  definite — so descendants' percentage heights resolved instead of deferring to
  content height. petboarding's PetChip carries an inline `height: 100%` (so long
  names wrap) and filled its container instead of sizing to its content: the
  "PetChips expand to full height" regression on the KennelLayout page.

  `.q-card--horizontal` and `.q-card__actions` keep their flex declarations —
  only the base rule's `display`/`flex-direction` were removed.

  Recorded in ADR 0014; guarded by `tests/q-card-percentage-height.spec.ts` in
  quasar-testing-harness (md3/md2/unstyled) and the chip-height assertion in
  petboarding's `kennelLayout` e2e.

- d9d78ae: QSelect's text input no longer reserves the dropdown arrow's clearance twice.

  `select/rules.ts` emitted `padding-right: 48px` on `.q-select .q-field__native`
  **and** on `.q-select .q-field__input`. The input sits inside the native's
  content box, so the two stacked: 96px of dead space on the right of the input.
  Measured on a phone-sized viewport (320px, value selected), the field box was
  200px → native 138px → input 90px → **42px of usable text area**, so typing
  scrolled after about two characters. At 375px the text area was 87–123px.

  Both paddings are gone. The arrow also went back into upstream's in-flow append
  row (`.q-select__dropdown-icon` no longer carries `position: absolute;
  right: 12px; top: 50%; translate: 0 -50%`), which is what had forced the flow to
  reserve the arrow's space by hand — `quasar@2.34.0` ships neither the paddings
  nor the positioning, and the control's own `padding: 0 12px` already holds the
  arrow 12px off the control's right edge. The input keeps upstream's
  `min-width: 50px !important` and `cursor: text`; the icon keeps the reference's
  `cursor: pointer !important` + `transition: transform 0.28s`. Typing now spans
  the native's whole content box instead of a 42px slot.

  The parity ratchet records the divergence from the reference bundle (which does
  carry both paddings) as select `target: 2`; guarded by `select-text-area.test.ts`
  (no `padding-right` on either selector, upstream's declarations still emitted)
  and the rewritten `select-dropdown-icon.test.ts` (no positioning, cursor and
  transition preserved, `rotate-180` still reaches the icon). Recorded in ADR 0012,
  which also supersedes ADR 0009's select instance.

  Supersedes the pending `.changeset/select-dropdown-icon-position.md`, which
  documented the arrow-centering behaviour this change removes; that behaviour
  never shipped in a release, so the file is deleted rather than left to contradict
  these notes.

- 540d6dd: fix(preset): give the standard field the underline container's corners

  The base `.q-field__control` carried `border-radius: var(--q-radius-sm)`, while
  `.q-field--standard .q-field__control` overrides only its two top corners — with
  the reference's `inherit`. The variant classes are mutually exclusive
  (`use-field.js`), so no other variant ever read the base value: only `standard`
  did, and only through the two corners it leaves unset. A default field therefore
  rendered `border-top-left-radius: 0px` with `border-bottom-left-radius: 8px`
  under md3 — "bottom rounded, top square" (petboarding, md3, the login form).

  Material's underline container is top-only extra-small with a flat bottom edge:
  Flutter's `UnderlineInputBorder` documents "the top left and right corners have a
  circular radius of 4.0" and zero bottom radii, and md3's text-field bottom edge
  is `md.sys.shape.corner.none`. So the base radius is deleted, and
  `.q-field__inner` — the control's _direct parent_, and the element the
  reference-pinned `inherit` actually reads — now carries the top radii as
  `var(--q-corner-extra-small)` (md3 4px, md2 4px, unstyled 0). Recorded in
  ADR 0011.

  Two further deviations the same probe turned up:

  - md2's shape scale stated `cornerExtraSmall: '3px'` where its own spec (filled
    `4px 4px 0px 0px`, outlined `4`) and `quasar.css` both say 4px — every md2
    outlined and standout field drew 3px corners. Fixed at the token, which both
    emitted families read (`--q-corner-*` and `--shape-corner-*`); `radiusXs`
    keeps its own 3px as the skeleton/checkbox alias.
  - the `.q-field--rounded` **root** rule was inert — `inherit` reads the direct
    parent (`.q-field__inner`), never the root, so no control could ever resolve
    it — and is removed. The variants that read the prop keep rounding the control
    themselves.

  Guarded by `field-corner-shape.test.ts` and, in the consumer's configuration,
  `quasar-testing-harness/tests/field-corners.spec.ts` (standard, filled, standout
  and standard+rounded in md3; standard and outlined in md2).

- 3af72d1: fix(preset): pad the standard and outlined field controls 12px in every style

  `components/field/rules.ts` derived the control's inline padding from the general
  spacing scale (`var(--q-space-md)`), which is 12px in md3 but 8px in md2 — so a
  standard or outlined field lost 4px of inline padding in md2, pulling a trailing
  marginal (the q-select dropdown arrow) 8px from the edge instead of 12px.

  The reference is 12px in every style: its `quasar-style-md2` block carries no
  field rule, so md2 inherits the base
  `.q-field--standard .q-field__control { padding-inline: 12px }` and
  `.q-field--outlined .q-field__control { padding-inline: 12px }`. The field's own
  token `--q-field-padding-x` is 12px in md2 and md3 (0 unstyled); both variants now
  use it. Filled keeps `--q-space-lg` (16px), which already matches the reference's
  `.q-field--filled > .q-field__inner > .q-field__control { padding-inline: 16px }`.

## 0.6.0

### Minor Changes

- f8da605: one rule per base; safelist derived, plugin classes opt in

  Every component is now one rule keyed by its BEM base (`/^q-fab$/`), with each
  element and modifier yielded inside through `[symbols.selector]` — 419 per-class
  matchers folded to one regex per base. Bodies moved verbatim, so the emitted CSS
  did not change: tsc clean, 194 tests, the parity gate holds (present 2214,
  missing 227, absent 42, mismatch 16) and the harness's DOM class-coverage stays
  at its 84 baseline on md3 and md2.

  The safelist is derived rather than hand-written (`scripts/compose-safelist.mjs`):
  an entry is dropped when the extractors supply it, when no arbiter knows it, and
  when it is a BEM member no rule can fire on — its styling flows from the base.
  What remains splits into a base list plus `pluginSafelistMap`, and a plugin's
  classes join only when the app declares them:

      QuasarPreset({ plugins: ['Dialog', 'Notify'] })

  Apps that drive Quasar only through `$q.dialog()`, `$q.notify()` or `$q.loading()`
  must declare those plugins or those classes are not safelisted; tag-only usage is
  unaffected, since the component extractor supplies the vocabulary from markup.

- b2f88de: One overlay layering scale, and the overlay drawer moves under the app bar
  (ADR 0007).

  The preset owned every layer as unrelated numbers, and the reference's own
  `.q-drawer--on-top: 7000` / `.q-drawer__backdrop: 6999` put an open mobile drawer
  above `.q-header` (2000) and above `.q-dialog` / `.q-menu` (6000). A consumer
  (petboarding) had to patch that out — and could not stop at one patch: raising
  the header to `7100` then covered dialogs, so dialogs went to `7200`. Two
  `!important` bumps, each forcing the next, recorded only in one app's `<style>`
  block.

  | selector              | was  | now      |
  | --------------------- | ---- | -------- |
  | `.q-drawer--on-top`   | 7000 | **1500** |
  | `.q-drawer__backdrop` | 6999 | **1499** |
  | `.q-page-sticky`      | 7000 | **1400** |

  Everything else stays: in-flow `.q-drawer` 1000, marginals 2000 (opener 2001),
  menus and dialogs 6000, `z-top` 7000, tooltip 9000, notify/loading 9499/9500,
  ajax bar and `.z-max` 9998. The contract, in edges: overlay drawer < marginals <
  menus/dialogs, overlay drawer > floating content, so an open drawer can no longer
  cover the app bar or a dialog, and a modal drawer still blocks a floating action
  button. `.q-page-sticky` at 7000 was above dialogs — and the reference carries no
  z-index for that selector at all.

  `docs/adr/0007-overlay-layering-scale.md` states the scale and why the
  alternative (raising the header, as consumers did) was rejected.

  Parity: the gate is declaration-level for finished modules, so `drawer` leaves
  `target: 0` and records two declared divergences
  (`.q-drawer--on-top|z-index`, `.q-drawer__backdrop|z-index`) in
  `parity-baseline.json`. The ratchet still fails on any _new_ drawer gap; only
  the "gap-free" assertion for that module is dropped, because the ordering is now
  a decision rather than a port.

- b5ef78b: close the rule audit: the classes Quasar ships that this sheet never styled

  A by-hand audit of all 101 rule modules against `quasar/dist/quasar.css` (the
  arbiter), the vendored reference bundle (regression cross-check) and Quasar's
  documented API, then the fixes it produced.

  **Added — classes and regions that had no rule at all:** the `q-document--*`
  scroll-lock family the 2.31 runtime actually sets; the ripple directive's
  `q-ripple*`; the ajax-bar; the bottom-sheet members; the `q-drawer`,
  `q-tabs__arrows--inside` and `q-slider--enabled` gaps; the platform
  `*-only`/`*-hide` pairs (8 bodies); the pointer helpers `all-pointer-events` and
  `no-pointer-events--children`; the whole animation-helper grammar
  (`.animated.infinite|hinge|faster|fast|slow|slower|repeat-1..3|delay-1..5s`,
  `dimmed`, `light-dimmed`, `q-animate--fade|--scale`, `rotate-45…315`); the helper
  residue (`hide-scrollbar`, `scroll--mobile`, `z-fab`, `inset-shadow(-down)`,
  `q-morph--internal`, `img.responsive`, `bg-brown`, `q-safe-area-padding`, the
  table empty state, the field message animation, the direction-less flip pair);
  the grid grammar's missing half (`col-xs-*`, bare `col-<bp>`, all offsets); 19
  `@keyframes` the sheet referenced but never defined.

  **Fixed — conflicts where a later yield silently won:** the badge is one merged
  yield now (font-size 12px per dist, per-style corner, 16px box), the
  linear-progress track keeps its token, the checkbox icon keeps 0.5em, the field
  focus shadow reaches 0.5, the stepper gains its vertical axis, six dead matchers
  that could never match a candidate are repaired, and the v1 `chat` module is
  gone (dist styles no `q-chat*`; `message` covers the real family).

  **0.x consumer impact.** New classes are emitted where Quasar's own stylesheet
  had them and this preset had nothing, so an existing app gains styling it had
  been missing — a drawer, a stepper's vertical rail, an animation helper, a
  scrolled table header — and no previously-styled class loses its declarations.
  The three cases where UnoCSS's token pipeline cannot route a class
  (`all-pointer-events`, `light-dimmed`, and the reduce-motion `.animated`
  override) ship through the preset's static CSS channel, so they are present
  whether or not the class is scanned. `bg-brown`/`text-brown` and the animation
  helpers are emitted by this preset instead of wind4, which changes nothing for
  consumers unless they had re-declared them; the delegation rule and its
  measurements are in `docs/adr/0002`.

- fda53cb: Ship the bare Quasar colours, and fix the package's dependency shape.

  **Palette.** `brown`, `grey`, `separator` and `dark-separator` are real palette
  entries now. They were commented out, and neither engine supplies them — wind4 has no
  `brown` in any form and spells its own palette `gray`, not `grey` — so `bg-brown`,
  `text-grey`, `bg-separator` … were unstyled while safelisted. The eight hand-written
  rules that stood in for them are gone; the palette provides them on demand.

  **Packaging.** `@unocss/core` is a peer dependency (it was a dependency, which gave
  consumers a second core instance and made `QuasarPreset`'s type incompatible with
  `Preset<any>` in their config). The source imports the concrete `@unocss/*` packages
  instead of the `unocss` meta-package, which also pinned exact versions, and
  `@unocss/preset-icons` plus the two transformers — all imported by `src/` — are
  dependencies rather than devDependencies.

  Consumers who want wind4's vocabulary compose it themselves; see
  `remove-wind4-dependency.md` for why the preset no longer nests it and what
  `quasarWind4Options` preserves.

- 4d64224: feat(preset): nest `@unocss/preset-mini` instead of `@unocss/preset-wind4`

  The preset shipped wind4 as its nested engine. wind4 registers its `--un-*`
  custom properties _on demand_ through `@property`, so a Quasar-only app (no
  wind4 utility in the content) referenced declarations nobody had defined: the
  `q-dialog` shadow chain `var(--un-inset-shadow), var(--un-inset-ring-shadow), …`
  was invalid and silently rendered nothing. It also marked every one of those
  properties `inherits: false`, which a consumer's engine cannot undo. On top of
  that its base reset clobbers Quasar's controls, and its bare `col-N` grid rule
  (`.col-6 { grid-column: 6 }`) shadows Quasar's flexbox `.col-6`.

  `preset-mini` has none of those problems: it states its defaults eagerly in one
  `*, ::before, ::after` block, ships no reset, and defines no bare `col-N`. The
  palette still reaches the engine through our `extendTheme`, so every
  `bg-*`/`text-*` class resolves to Quasar's value — verified for all 546 palette
  classes against the wind4 build (the only divergence, the two bare
  `light-blue` names, is now emitted by the preset itself).

  What this changes for consumers:

  - **Tailwind-ish utilities are no longer free.** The engine stays nested, so
    `flex`, `p-4`, `grid`, `gap-*` and friends still work, but their values come
    from mini's vocabulary. An app that wants wind4's value forms or its
    colour-mix output adds wind4 itself, with the exported options:

        import { QuasarPreset, quasarWind4Options } from 'unocss-preset-quasar'

        presets: [presetWind4(quasarWind4Options), QuasarPreset()]

    Passing the fragment preserves the behaviour the preset used to set up for
    you — no base reset (which otherwise clobbers Quasar's buttons) and the
    `dark:` variant mapped to Quasar's own `.body--dark` / `.body--light`.
    Without it, `dark:` utilities hang off Tailwind's `.dark` class, which Quasar
    never sets, so they never match.

  - **Order decides shared utilities.** With two engines present, the last preset
    wins for names both define (`bg-light-blue` in particular). Keep
    `QuasarPreset()` where it is in the array; Quasar-owned class names (`row`,
    `col-6`, `q-btn`, …) win in either order because the preset carries
    `enforce: 'post'`.

  - **Defaults we own moved into `--q-*`.** Declarations that referenced
    engine-internal names now read `var(--un-<name>, var(--q-<name>))` with our
    own default, and the opacity quartet reads `--q-<bg|text|border|outline>-opacity`
    outright — mini sets `--un-bg-opacity` to the _number_ `1` and registers no
    `@property`, so an engine-first read would invalidate our
    `color-mix(… var(--un-bg-opacity) …)` on any element carrying a mini colour
    utility. `--q-*` defaults are stated in the preset's `:root` block.

  - The `all-pointer-events` preflight workaround added in 0.5.5 stays: consumers
    who add wind4 still need their `all-` utility scoped the way wind4 writes it.

  `@unocss/preset-mini` moves from `devDependencies` to `dependencies`;
  `@unocss/preset-wind4` moves the other way, since it is now only used by the
  test suite's reference comparison.

- 3b316b5: feat(preset): tree-shaken style entries and style-owned rules

  Style configuration is now explicit and tree-shaken:

  - `QuasarPreset()` throws when neither `styles` nor `style` is passed
  - only listed entries ship (tokens + rules)
  - `QuasarStyleEntry` gains `rules` for declarations tokens cannot express
  - unstyled resets moved out of component rules into the style itself
  - fix: QMarkdown token colours in md3 (grouped stub selectors were only partly scoped)

### Patch Changes

- 1ed9f77: Stop `.q-btn-group > .q-btn-item` from overriding its buttons' colour.

  The rule carried `color: color-mix(in oklab, var(--light-on-surface) …)`, which
  the reference does not have — Quasar's own rule is
  `.q-btn-group > .q-btn-item { border-radius: inherit; align-self: stretch }` and
  sets no colour at all.

  That hardcoded surface colour only made sense while the base `.q-btn` painted no
  fill. The MD3 and MD2 style entries fill it (`btnBg: var(--q-primary)` with
  `btnColor: var(--q-on-primary)`), and this rule won on specificity — two classes
  against `.q-btn`'s one — so grouped buttons rendered the primary fill with dark
  on-surface text. Removing the declaration lets each button keep its own paired
  tokens: `--q-btn-color` when filled, `inherit` in the unstyled entry, which is the
  reference's behaviour.

  The `align-self: stretch` in the same rule is kept; it is the reference's.

- 1ed9f77: Give `q-btn-group` the MD3 segmented-control treatment.

  Every `.q-btn` is filled with `--q-btn-bg`, so grouped segments inherited the
  primary fill: the Day/Week toggle painted the _unselected_ segment
  `rgb(0,95,175)` while the selected one carried its own treatment — the two
  halves of the control looked inverted. The group scope now resets the fill to
  the reference's no-fill (`background-color: transparent; color: inherit` on
  `.q-btn-group > .q-btn` — Quasar's reference groups carry no fill), the
  selected segment is painted on `secondary-container` (light/dark pair, keyed
  off `aria-pressed`, which is how `q-btn-toggle` marks selection), and the
  outer edges take the group's pill radius via `border-radius: inherit` — the
  reference's own mechanism — while inner corners stay square.

  The `.q-btn-item.bg-primary` special-cases are untouched and keep winning
  through their `!important` at higher specificity, so explicitly marked
  buttons still render filled. Unstyled stays flat: the inherited radius
  resolves to its zeroed corner tokens.

- b2f88de: Let the calendar month body scroll horizontally instead of clipping.

  `.q-calendar-month__body` is ported verbatim from
  `@quasar/quasar-ui-qcalendar/dist/QCalendarMonth.css`, `overflow: hidden`
  included. The vertical clip is the library's contract and is kept; the shorthand
  also swallowed the horizontal overflow, so a month grid wider than its container
  — a narrow viewport, or a fixed-width panel — had its later columns clipped with
  no way to reach them. `overflow-x: auto` restores that.

  A deliberate divergence from the ported stylesheet, recorded here rather than
  applied silently. The workaround it replaces appeared twice downstream, as
  byte-identical overrides.

- 3b45bbb: The checkbox is an 18dp box with a 2dp corner, and its check is on-primary.

  Rendered in the app (the payments page's bank-link dialog holds the only
  QCheckbox, so Quasar's markup was injected into a running page and shot at 4×),
  the checkbox drew a 36px **circle** containing a tiny framed square, and when
  checked it drew a **dark square** on the primary fill instead of a check.

  Three causes in `components/checkbox/rules.ts`:

  - `__inner` carried `font-size: 36px` with `border-radius: 50%`, so the `1em`
    box was a 36px circle — the radio's shape at double MD3's icon size. It is now
    `18px` with a `2px` corner.
  - `__inner--truthy .q-checkbox__bg { background-color: currentColor }` filled the
    glyph box with `on-surface-variant`, because the truthy state changes only the
    border and background, never `color`. The check path now states
    `stroke: var(--q-on-primary)` for both the truthy and indeterminate states,
    over the primary fill.
  - Quasar's dist insets `__bg` to the middle 50% with its own 2px border — the
    tiny framed square. The glyph box now fills the 18dp square.

  The 40dp MD3 state layer is stated explicitly instead of inheriting the box's
  footprint.

  `duplicate-yield-folds.test.ts` pins `.q-checkbox__inner` to the reference's
  values, so this is recorded there as the preset's first **documented MD3
  deviation** (`MD3_DEVIATIONS`, with the value and the reason) rather than by
  editing the reference fixture or dropping the site's coverage. The `q-radio`
  entry stays pinned to dist — untouched here.

  Covered by the new `test/checkbox-shape.test.ts`.

- 1ed9f77: Raise control heights to 48dp through a dedicated `--q-control-height` token.

  The audit probed 375px and found `48x40`, `64x40`, `72x40`, `56x40` buttons and
  ~250 sub-48 controls: `.q-btn` took its height from `btnMinHeight: 2.857em`
  (40px at the 14px md3 button font), `.q-field__control` from the shared
  `--q-comp-md` (40px), round buttons from `3em` (42px) and the dense variants
  from `2em`/`2.4em` (30/33.6px — the header's Menu button among them).

  Every control _height_ declaration now reads `var(--q-control-height)`
  (`48px` for MD3 and MD2, `auto` for Unstyled). The shared component scale does
  **not** move: `--q-comp-md` is also `font-size` for banners, list items and
  radios, and raising it would jump body text to 48px. Width declarations
  (`min-width` on round/dense-round) keep their reference values — this is a
  height-only change.

- 3b45bbb: A dialog paints one surface — its card — and dims the page behind it.

  Two rules in `components/dialog` were painting on _full-viewport_ elements, and
  both showed up as "a giant white backdrop behind the dialog" on the add-payment
  dialog:

  - `.q-dialog__backdrop` derived its colour from `--q-dark` with a comment
    asserting that token stays dark in both schemes. It is the MD3 _surface_ role
    (light `#fcfcff`; `theme/colors.ts` derives `dark` from `light.surface`), so in
    the light scheme the scrim was a 32 % white veil instead of a dim. It now uses
    the reference's own scheme-independent `rgba(0, 0, 0, 0.4)`.

  - `.q-dialog__inner` is rendered by Quasar as `… standard fixed-full flex-center`
    (QDialog.js) — inset 0, the whole viewport — where stock Quasar gives it no
    background. Giving it `var(--q-surface)` and `box-shadow` (clamped by this
    file's own `max-width: 90vw` / `max-height: 90vh`) painted a visible white
    90vw × 90vh rounded panel behind every dialog. Measured: inner `1296×810` at
    `(0,0)` with `rgb(252, 252, 255)` while the real card was `400×418`. The inner
    is transparent again, and the MD3 ambient shadow (`level_3`) moved onto the card
    that carries the `surface-container-high` background — the surface it belongs to.

  Layering is untouched: the backdrop keeps `pointer-events: all !important` and
  `z-index: -1`, and the inner keeps its `max-*` and centring. Covered by
  `test/dialog-backdrop.test.ts`.

- b081636: Restore the `!important` on the drawer backdrop's z-index.

  The reference states `.q-drawer__backdrop { z-index: 2999 !important }`, with the
  flag doing real work: Quasar renders that element as
  `<div class="fullscreen q-drawer__backdrop">`, `.fullscreen` carries
  `z-index: 6000`, and both selectors are a single class — so without the flag the
  later `.fullscreen` won on source order and the backdrop landed at 6000, above the
  app bar's 2000. With the drawer open at mobile width the backdrop covered the
  whole viewport and swallowed every click on the header's controls, which is the
  `layout-polish` "header controls are hittable at 375px" guard and the
  `nav-drift` drawer-item click.

  The scale itself is unchanged: this preset keeps ADR 0007's 1499, one step below
  the overlay drawer. The parity gate strips `!important` before comparing, so it
  could not see the missing flag. `test/drawer-backdrop.test.ts` now pins it.

- 02320b6: Pair the navigation drawer's selected item text with its container.

  `.q-drawer__content .q-list > .q-router-link--active` painted a
  `secondary-container` background with `--q-primary` text. md3 wants
  `on-secondary-container` on both — the pairing the preset's own
  `specs/reference/normalized/md3-lists.json` records as
  `label/selected_text_color_token`.

  The correct token already existed (`--q-item-active-color`) but was only
  bound to `.q-item--active`, a class `to=` links never receive; router
  links take `q-router-link--active` instead. Applied in both light and
  dark rules.

- 3a125f7: Let the md3 FAB radius win over `q-btn--rounded`.

  Quasar's `QBtn` adds `q-btn--rounded` to every fab (`rounded || fab ||
  fabMini`), and `.q-btn--rounded` resolves to `var(--q-btn-rounded-radius)`
  = `--q-radius-xl` = 28px, emitted after `.q-btn--fab`. A 56px fab
  therefore computed to a full circle instead of md3's 16px.

  Applied as `!important` on `--fab` and `--fab-mini`, restoring the intent
  main carried as `!rounded-$q-fab-radius` (`07306d6`) after the rewrite
  deleted the shortcut file it lived in.

- b2f88de: Hide `__before` while it is empty, like `__after` and `__append` already are.

  `.q-field__before` carries `padding-right: 12px` in Quasar's own sheet, and the
  reference's `min-width: 56px` rides on the same selector, so a field with an
  empty `#before` slot reserved a gutter in front of its control — while
  `__after:empty` and `__append:empty` collapsed. The slot now collapses too.

  Consumers that relied on the reserved gutter for a slot they deliberately keep
  empty (a fixed-width lead-in) see a tighter field. That is the point of the
  change: the alternative is every consumer repeating
  `:deep(.q-field__before:empty) { display: none }`, which is what this replaces.

- b2f88de: Lay the field root out as a row, so `__before`/`__after` sit beside the inner.

  `.q-field` (and `.q-select`, which is the same element) was emitted with
  `flex-direction: column`. Quasar's own sheet sets no flex-direction on the root
  at all — the root carries `row no-wrap items-start`, and its children are
  `__before`, `__inner`, `__after`: siblings. With `column` every marginal stacked
  above `__inner`, so a field with a `#before` slot grew a second row: on
  petboarding's `/employee/labels/pets` the search field measured 112px tall with
  its control's centre 28px below the print button's, and the toolbar grew with
  it. Declaring `row` matches what `.row` already resolves to; no other field
  changes, because without a marginal the single child lays out the same either
  way (measured across 19 petboarding routes: only the labels field was affected).

- 3b45bbb: `.flex.inline` reaches the sheet, so a `flex inline` consumer stays inline-flex.

  Quasar pairs each flex utility with a two-class companion
  (`ui/src/css/core/flex.sass`): `.row,.column,.flex { display: flex }` plus
  `.row.inline,.column.inline,.flex.inline { display: inline-flex }`. The preset's
  own `^flex$` rule yields that companion exactly as `^row$`/`^column$` do — but
  it never _runs_, so the companion never reached the sheet at all (not a cascade
  loss: `.flex.inline` was absent from the built CSS). UnoCSS takes the first rule
  that matches a token, and the engine's own `flex` utility claims `flex` before
  the preset's rules are consulted. `.row`/`.column` have no engine counterpart,
  which is why only `flex` was missing.

  QBadge ships `class="q-badge flex inline …"`, so this is user-visible:

  - `/admin/invoices` at 1440: the "Overdue" badge measured **287×16** — stretched
    to its 285px block parent (`div.col-3`) instead of hugging its ~56px label.
  - the same badge at 375: **40×16** with `scrollWidth 42 > clientWidth 40`, so
    the label clipped to `Overdu`.

  The companion is now stated as a transcribed reference default, alongside the
  breakpoints. No rule of the preset's can win the matcher race, but it does not
  need to: the two-class selector's 0,2,0 outranks `.flex`'s 0,1,0 wherever both
  apply, so source position is irrelevant. Measured after the change: both
  viewports render `display: inline-flex`, **56×16**, no clip, label intact.

  Covered by the extended `test/grid.test.ts`, which loads `presetWind4` _and_ the
  preset to reproduce the matcher conflict, and asserts the companion is emitted
  with `display: inline-flex` while `.flex` alone still grows and
  `.row.inline`/`.column.inline` keep working.

- 1438c55: Fix the responsive grid and the palette-colour cascade.

  `col-<bp>` / `col-<bp>-N` were emitted with no media query. Quasar puts them
  inside `@media (min-width: <bp>)`, and that wrapper is load-bearing: without an
  at-rule frame between them, `.col-sm` and `.col-12` are equal specificity and the
  base span wins by source order — so a `col-12 col-sm` cell stayed full width at
  every viewport and a legend rendered as a vertical stack. A rule body cannot
  carry an at-rule (a nested `@media` key stringifies to `[object Object]`), so the
  wrapper now comes from a variant whose `match` returns `{ matcher, parent }`.
  `xs` is the base breakpoint and stays unwrapped.

  Rule bands are now explicit UnoCSS layers — `quasar.grid`, `quasar.components`,
  `quasar.app`, `quasar.styles`, all ahead of `default`. Array order could not
  reach utilities the consumer's engine generates: Quasar's palette colours
  (`bg-pink`, `bg-yellow-2`) come from `extendTheme`, not from a rule here, so they
  landed before the component rules and
  `.q-badge{background-color:var(--q-primary)}` beat them on equal specificity —
  every badge rendered primary regardless of its `color` prop. The relative order
  is unchanged and still asserted: grid/container utilities stay ahead of the
  components, so component layout keeps winning on equal specificity.

  `mergeDuplicateRules` now carries a rule's meta through when it rebuilds a merged
  group. The meta is where `layer` lives, and it was being dropped for every
  duplicated regex, which would have silently returned those rules to `default`.

- 560cdcd: md2: the pill releases the button floor — its width was never the spec's to state

  The md2 spec states `min_width_px: 64` on the variants it names — contained,
  outlined, text — beside `padding_left_right_px`, as a floor under "the size of the
  text label with 16dp padding". MD2 knows no pill at all (`border_radius_px: 4`), so
  a pill's width is spec-silent, and the authority chain hands that to dist, which
  declares no `min-width` anywhere in the `.q-btn` family. Quasar v1.22.10 — the
  md2-era build — has none either.

  `.q-btn--rounded` now states `min-width: auto`. In md3 and unstyled that is a
  no-op (their base token is already `auto`), which is the md3-does-not-move proof;
  in md2 it releases the 64px clamp. Scoped to `--rounded` and never `--rectangle`,
  because QBtn's class assembly is `round ? 'round' : 'rectangle' + ...` — every
  non-round button carries `q-btn--rectangle`, i.e. that class IS the spec's own
  text/outlined/contained, and it keeps the floor.

  The element that asked for this is the occupancy day cell: `q-btn--outline
  q-btn--rectangle q-btn--rounded`, measured at 64x48 (a stadium — an action-button
  width against the 48dp floor's height). It is a calendar date, and MD2 sizes dates
  in the date-picker section: date bounding box 40x40dp, selected date 36x36dp,
  4dp apart (m2.material.io/components/date-pickers), with a 32x32dp minimum touch
  target. Live after: 35 day cells at 48x48 and 40x48, content-sized like dist and
  md3, the 40-wide cells on the spec's own 40dp box.

  Fabs carry `q-btn--rounded` too, and that rule emits after `--fab`, so the fab
  rules re-assert `min-width: var(--q-fab-size|-mini-size) !important` — the same
  treatment the file already gives their radius. Verified in a real engine over the
  generated md2 CSS (pill 0px, plain 64px, round 64px, fab 56px, mini 40px) and live
  in the app (the rail's `<q-btn fab>` measures 56x56 with min-width 56px).

- d4dcbbb: md2: a metric token for the labeled push-down, and round buttons that are round

  Two values disagreed with `quasar.css` for the same underlying reason — neither was
  stated as the absolute length the arbiter states. md2's compressed spacing scale exposed the
  first; a font-relative `3em` paired with an absolute height exposed the second.

  **Labeled fields (AUD-MD2-001).** The push-down that clears a floated label was
  `padding-top: var(--q-space-xl)`: 24px in md3, 16px in md2. Every floated field in
  md2 therefore rendered its value underneath its label — measured live at −9.2px of
  text overlap on the pet edit dialog, 10 of 10 floated fields. It now reads
  `--q-field-labeled-padding-top`, a _metric_ token: 28px in md2, 24px in md3. 28px
  because the invariant decides it (a label and its value must not intersect):
  dist's own 24px still intersects by up to 1.2px at this geometry, 28px clears by
  +1.8px. Both paths take the metric — the labeled native and the
  auto-height/select control container.

  **Round buttons (AUD-MD2-002).** `.q-btn--round` paired `min-width: 3em`
  (font-relative, so 19/24/30/34/42px across contexts) with `min-height:
  var(--q-control-height)` (48px), making every round button an ellipse: 178
  instances over both viewports, 54 of 56 on the admin routes alone. Both sides now
  come from one metric per style — md2 takes the md2 spec's button `min_width_px`
  (64) as its width _and_ height, md3 keeps `3em`/`auto` so its own audited
  rendering does not move. `min-height` still reads the 48dp floor token, so the
  square only ever raises it; dense round keeps dist's own tighter width (2.4em on
  md3). After: 0 of 56 non-square, every round button 64x64, `--fab` untouched at
  56x56.

  The md3 sheet's _resolved_ values are unchanged from before these commits apart
  from an explicit `height: auto` — the property's initial value, declared so md2 can
  put a square side there.

- 66d2b4a: Follow the md3 state-layer opacities for hover, focus and press.

  The reference bundle hardcodes `0.15` for all three, which on a nav rail
  or list row reads as a smudge rather than a state change. md3 specifies
  hover +8%, focus +10%, press +10%, tinted with the content colour
  (`m3.material.io/foundations/interaction/states/state-layers`).

  There was no press rule at all, so clicking was indistinguishable from
  hovering. The new press selector carries both `:hover` and `:active` on
  purpose: its declarations match the focus rules, so UnoCSS folds it into
  that group, and that group is emitted _before_ `:hover` — at equal
  specificity, hover would have won on source order alone.

  `focusable`, `hoverable` and `manual-focusable` consequently move off
  `target: 0` in the parity ratchet. They now diverge from the vendored
  Quasar reference deliberately, and the divergence is recorded in the
  baseline rather than hidden — same treatment `item/rules.ts` already
  applies where md3 and the reference disagree.

- f16a945: QParallax renders again: the media child gets the block the reference states.

  `components/parallax/rules.ts` yielded a third child, `q-parallax__image`, with a
  comment where the declarations should be. Quasar never renders that class — the
  markup is `.q-parallax__media > img|video` — so the block came out empty, was
  dropped, and the image kept the UA's `position: static`.

  That is fatal for this component rather than merely off-spec: QParallax drives the
  image from script, writing `transform: translate3d(-50%, <y>px, 0)` on load. The
  reference pairs that transform with

  ```css
  .q-parallax__media > img,
  .q-parallax__media > video {
    position: absolute;
    left: 50%;
    bottom: 0;
    min-width: 100%;
    min-height: 100%;
    will-change: transform;
    display: none;
  }
  ```

  Without it the translate moved an in-flow 1024×845 image 425px below the top of a
  200px `overflow: hidden` box, and the component came out an empty white panel in all
  three styles — the flattest capture of the 219-dump visual pass, with **0** non-white
  pixels. The CDN image loaded fine all along; nothing was wrong but the rule.

  The rule now states that block (`display: none` is the reference's own — the
  component flips the image to `initial` when it is ready, which a live probe reads
  back as `display: block`). Measured after the change: `position: absolute`,
  `left: 200px` (50% of the 400px box), `bottom: 0`, natural 1024×845 spanning
  -220…625 against the 200px box — bottom-aligned and covering — with 79,593 non-white
  pixels where there were none.

  Covered by the new `test/parallax.test.ts`, which also pins that
  `q-parallax__image` is never targeted again.

- 2608ebd: Selected rating stars are opaque again: `.q-rating__icon--active` keeps its
  `opacity: 1`.

  The rule was already right. The generator yields `.q-rating__icon { opacity: 40% }`
  and then `.q-rating__icon--active { opacity: 100% }`, in the order
  `quasar.css` states them. What the sheet did with that order was not.

  UnoCSS's `mergeSelectors` groups selectors that share a declaration body and re-homes
  the group to the alphabetically first of them, and ten components yield
  `opacity: 100%`. `.q-carousel .q-carousel__thumbnail:hover` sorts before
  `.q-rating__icon`, so the group carrying `.q-rating__icon--active` was parked 91 kB
  earlier in the built sheet — above the base rule it has to override. Both selectors
  are 0,1,0, so source order decided it, and the base won:

  ```text
  128947  .q-carousel…,.q-rating__icon--active,… { opacity:100% }
  220471  .q-rating__icon { color:currentColor; opacity:40%; … }
  ```

  Measured on `/q-rating?style=md3` before the change: every star computed
  `opacity: 0.4`, the four selected ones painted `rgb(252, 219, 167)` instead of
  `#f9a825` — 0 strongly-orange pixels against 420 pale ones, which is what the 219-dump
  pass saw as washed-out stars. After: the four compute `1` with `rgb(249, 168, 37)`
  (380 orange pixels), the unselected one stays at `0.4` as the reference has it, and
  `.q-rating--no-dimming .q-rating__icon` still wins — on specificity (0,2,0) rather
  than on where the sheet happens to place it.

  The `/^q-rating$/` entry now carries `{ noMerge: true }`, which keeps this component's
  selectors out of the merge and lets reference order stand. Covered by
  `test/cascade-order.test.ts`, which generates `q-rating q-carousel` on purpose: against
  `q-rating` alone there is nothing to merge with, and the inversion cannot reproduce.

- 1ed9f77: Restore Quasar's screen breakpoints and move the component size scale off
  Quasar's reserved names.

  `--q-size-{xs,sm,md,lg,xl}` belongs to Quasar — `ui/src/css/core/size.sass`
  defines it as `0 / 600px / 1024px / 1440px / 1920px`, and the Screen plugin
  parses those declarations out of the stylesheet to build `$q.screen`. This
  preset replaces `quasar.css` for consumers who build with `disableSass: true`,
  but it emitted none of them: the component size scale squatted on the same
  names (`--q-size-sm: 24px`, `--q-size-md: 40px`, `--q-size-lg: 56px`, no
  `xs`/`xl`). `parseInt('24')` then made every viewport report as `xl`, so
  `$q.screen.gt.sm` was true on a 390px phone — drawers opened over the whole
  page, the scrim covered the content, and the sticky FAB was unclickable.

  The five breakpoint literals are now stated at `:root` (the same mechanism as
  the shape roles), and the component scale has been renamed to
  `--q-comp-icon/-sm/-md/-lg`. The Unstyled entry keeps its `--q-comp-*: 0`, and
  the dark blocks carry no `--q-size-*`. Consumers reading `--q-size-sm` for the
  _component_ value must switch to `--q-comp-sm`; consumers reading the
  _breakpoint_ name now get Quasar's value, which is the point.

- e90facf: round buttons are round in md3 and unstyled: both sides read the 48dp floor

  dist pairs `.q-btn--round`'s `min-width: 3em` with `min-height: 3em` — both
  font-relative, scaling together into a circle. Our deliberate 48dp touch floor
  pins the height to an absolute instead, so the font-relative width drifted away
  from it in every context: measured md2-before-fix, 19/24/30/34/42 wide against
  48 tall; and md3 is no better off the floor — its button font is 14px, so 3em =
  42 against 48 (an oval at default typography), while dense round was 2.4em
  against 48 (an oval at every size).

  `--q-btn-round-min-width` and `--q-btn-round-dense-min-width` now read
  `var(--q-control-height)` in md3 and unstyled: one source for both sides of the
  box, so the diameter _is_ the touch floor and cannot drift apart from it again.
  md2 keeps its spec's 64px (unchanged, still 64x64). Unstyled has no floor by
  design (`controlHeight: auto`) — taking the same source still keeps its box
  symmetric. Verified per style in a real engine at 14/16/18/24px fonts (24/24:
  md3 48x48, md2 64x64, unstyled square); the sweep's shape divergences went 1 → 0.

- 3b45bbb: Status colours resolve per scheme, so they clear 4.5:1 wherever Quasar uses them.

  Quasar reads one token per status for two roles — `.text-positive` (text, e.g.
  the money columns) _and_ `.bg-negative` / `color="negative"` (a fill under a
  white glyph or label) — and `theme/colors.ts` harmonized a single hex per
  status for both schemes. Those brand hexes are mid-tone, so they clear 4.5:1
  against neither a white nor a near-black surface:

  - `text-positive` measured **2.33:1** on the light surface and **2.22:1** on the
    zebra row.
  - `text-negative` measured **2.68:1** on the dark surface and **2.56:1** on the
    zebra row.

  `renderQuasarDarkBlock` stated the reason it left them alone — "identical in
  both schemes, like quasar.css constants" — but the dark palette is not the
  light one, and the status fills are not constants.

  Each status is now derived from a tonal palette built on the _harmonized_ brand
  hue and pinned to an MD3 tone per scheme (`STATUS_TONE` in `theme/colors.ts`),
  never to a hand-picked hex: light takes MD3's own light-error rung (40) → 6.3:1
  as text and 6.5:1 for white on the fill; dark takes 60, one rung below MD3's
  dark error (80), because at 80 the fill drops to 2.1:1 under a white glyph
  (below 1.4.11's 3:1) while 60 keeps the text ≥4.5:1 (5.2:1) and the glyph ≥3:1
  (3.2:1). Light `--q-negative`, which already passed, keeps its rung.

  `info`/`warning` stay shared on purpose: nothing in the app renders them, so no
  contrast measurement covers them.

  Covered by `test/status-colors.test.ts`, which asserts both the derivation (the
  two schemes differ; every text pairing clears 4.5:1 on its own surface and on
  the table row; a white glyph stays ≥3:1 on each fill) and the emission (`:root`
  and `body.body--dark` both declare `--q-positive`/`--q-negative`, with different
  values — the block that previously omitted them entirely).

- 3b45bbb: An active tab's label takes the palette colour in the light scheme too.

  The preset already stated the colour — `.q-tab--active { color: var(--q-primary) }`,
  merged into one block with its `.body--dark` twin — but it never won the cascade.
  Plain `.q-tab--active` is 0,1,0, exactly like the base `.q-tab { color: inherit }`
  (dist's value) that the sheet emits _later_, so the inherited page colour won and
  the label computed `rgb(0, 0, 0)` on a transparent background. In dark it worked,
  because `.body--dark .q-tab--active` carries an extra class and outranks the base.

  Measured on `/admin/payments` before the change: the active rail item's label
  `rgb(0, 0, 0)` with `--q-primary: #00658f`, so the only selected affordance was the
  indicator pill (56×32, radius 16px, `oklab(0.9126 -0.0133 -0.0267)`, opacity 1).
  After: `rgb(0, 101, 143)` — the palette value — with the pill byte-identical.

  The rule now carries both classes (`.q-tab.q-tab--active`, 0,2,0), so it wins
  wherever the sheet places it — the same two-class idiom as the reference's
  `.flex.inline` companion. The pill is untouched and stays as the deliberate MD3
  deviation from Quasar's 3 dp tab indicator.

  Covered by the new `test/tab-active.test.ts`, which asserts the two-class selector
  states `var(--q-primary)`, that the inactive tab still inherits (dist's value), and
  that the pill keeps its geometry and its `--q-secondary-container` fill — including
  its `.body--dark` override.

- 5bec234: fix(preset): restore the public `unocss-preset-quasar/theme` entry point

  The rewrite dropped the `./theme` export, but `QuasarTheme`, `defaultTheme`,
  `generateTheme` and `setThemeColors` are published API: `@modular-api/fastify-oidc`
  types its `themeColors` option as `QuasarTheme['colors']`,
  `@modular-api/oidc-interactions` calls `setThemeColors()`, and the `--light-*` /
  `--dark-*` / `--*` custom properties it writes are read by consumer CSS. Apps
  importing the subpath failed at start with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

  The subpath is exported again (`src/theme/quasar-theme.ts`), and `generateTheme`
  derives its Material values from `generateColorTokens` — the same generator behind
  the preset's `--q-*` preflight — so an injected theme matches the emitted CSS.

- e467140: chore: update dependencies

## 0.5.5

### Patch Changes

- 7966f51: fix: emit `.all-pointer-events` as a preflight so QDialog menus stay clickable

  `all-pointer-events` was defined as a static rule, but `@unocss/preset-wind4`'s
  `all` scope variant (`scopeMatcher("all", " ")`) consumes the `all-` prefix of
  `all-pointer-events`, so the rule never matched (`parseToken` returned null)
  and the class CSS was never generated. Quasar's QDialog internal menu portal
  relies on `.all-pointer-events { pointer-events: all !important }`; without it,
  dropdown options rendered inside dialogs were unclickable (a `q-field__bottom`
  element intercepted pointer events).

  Move the class into the preset's preflights (which bypass token matching) and
  keep it in the safelist.

## 0.5.4

### Patch Changes

- bd160dd: Fix `q-tab__indicator` to span the parent QTab width

  - **md3**: the tab indicator is now a full-width, bottom-anchored pill whose
    height is 40% of the tab height (radius `--q-radius-full`, background
    `--light-secondary-container`). Previously it was a fixed 56×32px pill that
    only covered ~60% of the tab and rendered left-aligned because
    `left-[calc(50%-28px)]` is invalid CSS (missing spaces around `-`).
  - **md2 / unstyled**: the indicator matches Quasar's own design — a 2px
    full-width bottom bar with `background: currentColor`.
  - Per-style values are expressed through the `--q-tab-indicator-*` tokens, so
    the shared shortcut stays style-agnostic.

## 0.5.3

### Patch Changes

- 2fd1af4: Restore `MaterialDesign2` / `MaterialDesign3` / `Unstyled` as the canonical style-entry exports

  - The style entries exported from `unocss-preset-quasar/styles` are named
    `MaterialDesign2`, `MaterialDesign3`, and `Unstyled` again (as in 0.4.x),
    matching the module path (`styles/`).
  - The 0.5.x names — `Md2StyleEntry` / `Md3StyleEntry` / `UnstyledStyleEntry` —
    are kept as deprecated aliases, so configs written against 0.5.0–0.5.2 keep
    working unchanged.
  - This restores the `MaterialDesign*` / `Unstyled` exports that 0.5.2 removed,
    which broke `import { MaterialDesign3 } from 'unocss-preset-quasar/styles'`
    for existing consumers at module-load time.

## 0.5.2

### Patch Changes

- 696c8af: refactor: derive runtime tokens from the StyleSpecs — single source of truth

  - The per-style runtime token values (`--q-*`) are no longer hand-maintained
    in `core/_tokens.ts`; they are derived from the StyleSpecs
    (`spec/md3.spec.ts`, `spec/md2.spec.ts`, `spec/unstyled.spec.ts`) via
    `core/_tokenDerive.ts`. Edit a spec to change a style.
  - Removed the deprecated `MaterialDesign2` / `MaterialDesign3` / `Unstyled`
    style-entry aliases, the unused `mergeTokens()` export, and the dead
    `DesignTokens.dark` block. `style` remains a supported shorthand for
    `styles: [style]`.
  - Corrected MD2 hover-state opacity from 0.08 to 0.04 to match the MD2
    specification (the old value was a copy of MD3's).
  - Added a drift-guard test (`test/token-derive.test.ts`) that fails if a
    spec edit silently changes an emitted `--q-*` value.

## 0.5.1

### Patch Changes

- fix: `text-overline` no longer applies `text-transform: uppercase`

## 0.5.0

### Minor Changes

- bdcc114: **Breaking: single shared component tree driven by CSS-variable tokens; runtime style switching.**

  - Remove per-style component trees (`md3/`, `md2/`, `unstyled/`). A style is now only a token
    stylespec: `{ name, tokens }` (see `QuasarStyleEntry`). One shared `styles/shared/` tree is
    the base for all styles; `md3`/`md2`/`unstyled` are pure token entries.
  - Drop `tokens`/`scoped` preset options and `bodyClass` scoping. The preset option is now
    `styles?: QuasarStyleEntry[]`; tokens live under `theme.quasar.tokens`.
  - Add `setStyle(name)` / `getActiveStyle()` exports from `unocss-preset-quasar/styles` for
    runtime CSS-variable swapping (body-class switch). Dark mode still uses the `--light-*` →
    `--dark-*` token swap via `body--dark`.
  - Component tokens (e.g. `btnRadius`, `btnBg`, `btnTextTransform`) are emitted per style block;
    md2 vs md3 vs unstyled differences are expressed as token values, not duplicate trees.
  - Elevation utilities now also accept Quasar's native `q-elevation-N` class names (in addition
    to `elevation-N`), and `text-overline` emits `text-transform: uppercase` like Quasar's own
    typography helper.

### Patch Changes

- 0f8fb72: **Default style applies out of the box — no `body.quasar-style-*` class required.**

  The first style entry is now also emitted unscoped on `:root` (with `body.body--dark`
  dark overrides), so the default style applies with zero config and no JS —
  `var(--q-*)` tokens resolve without any body class.

  - Every entry — including the default — keeps its scoped `body.quasar-style-{name}`
    block, so `setStyle()` runtime switching still works and scoped selectors
    outrank the `:root` default in the cascade.
  - Color palette tokens (`--light-*`, `--dark-*`) were already unscoped; this makes
    shape/size/component tokens behave the same way.

## 0.5.0

### Minor Changes

- 6c46a60: feat(spec): introduce StyleSpec as single source of truth

  - Add `StyleSpec` schema with token, component, accessibility, and layout sections
  - Add `md3`, `md2`, and `unstyled` spec modules under `src/spec/`
  - Add spec registry with `getStyleSpec()` and `listStyles()`
  - Add `bindSpec()` interpolation helper for spec-driven component templates
  - Migrate components to spec-driven templates where templates differ only in literals
  - Delete `material_design_2_machine_spec.json` and `material_design_3_machine_spec.json` (superseded)
  - Add `docs/CONVERSION.md` documenting the migration rationale
  - Add `"./spec"` subpath export for the spec module

### Patch Changes

- ba08a4e: fix: remove text-center from q-item__section

## 0.4.1

### Patch Changes

- 4adc694: fix: QField root element now has w-full for full-width layout

  - QField: add `w-full` to `.q-field` shortcut so QField-based components (QSelect, QInput, etc.) fill their container width

- 3c3878c: fix: add missing base `.q-item` and `.q-item__section` flex layout rules

  The preset only emitted `q-item__section--side`, `--main`, `--avatar`, etc.
  modifiers but never the base structural rules that make a Quasar item lay
  out as a horizontal flex row. As a result every section stacked as a
  block-level element, so the side section (rating / action buttons) rendered
  on top of the main content and caption rows could not stretch to full width
  — most visible on narrow screens (e.g. PetItem in a narrow card column).

  - `.q-item` now gets `display:flex; flex-wrap:nowrap`
  - new base `.q-item__section` rule adds `display:flex; flex-direction:column;
    flex-wrap:nowrap; align-items:stretch`

  Applied to md3, md2 and unstyled styles.

## 0.4.0

### Minor Changes

- af2c185: fix: QField dark mode, QTooltip position, QCarousel styling, QDate calendar

  - QField: dark mode input text uses #fff, labels use on-surface-variant per MD3 spec
  - QTooltip: add position:fixed in MD3/MD2 preflights to fix hover not showing
  - QCarousel: slide explicit h-[400px], no-repeat background, remove default padding
  - QDate: fix calendar overlapping header and missing width in md3
  - Replace hardcoded dark:text-* utilities with token-based colors throughout
  - Restore qe tagged templates for BEM __ in brackets

## 0.3.8

### Patch Changes

- 814c7bd: fix: replace UnoCSS shorthand translate utilities with explicit [transform:...] arbitrary values to prevent specificity conflicts when other transform properties (scale, origin) are present

  fix: remove opacity-0 from q-img\_\_image base class and use !important on q-img\_\_image--loaded to ensure loaded images display correctly

  fix: remove overflow:hidden from html,body in QLayout preflights to restore page scrollability

  fix: add unstyled QDrawer background color tokens

- 6f6cc78: wind4 compatibility upgrade

  - Replace beasties normalize with modern reset in @layer 0-reset
  - Disable wind4 base reset (`preflights: { reset: false }`)
  - Fix `border-[Npx]` → `[border-width:Npx]` across 38 occurrences
  - Remove `q-btn--rectangle` shortcut from MD3 (rounded by default)
  - Increase QBtn standard specificity via `.q-btn--standard.q-btn--rectangle`
  - Fix checkbox `stroke-dashoffset` and `stroke-width` for wind4
  - Fix `q-dark` shortcut CSS variable references
  - QField: control-container flex-grow, standard padding, append icon color
  - QIcon: `text-inherit` for parent color override
  - QTab indicator: centered pill with `secondary-container` bg
  - QBtn flat/outline: add `rounded-[28px]`
  - Layer config: `0-reset`, `1-modifier`, `2-base`, `3-components`, `4-state`

## 0.3.7

### Patch Changes

- 4782adf: Fix BEM class-name mangling in bracket-variant selectors

  UnoCSS preset-wind4's cssVarsRE incorrectly converts BEM double-dash modifiers
  (e.g. `--flat`, `--mini`, `--highlighted`) inside bracket-variant selectors to
  `var()` references, producing invalid CSS class selectors like
  `.q-btnvar(--flat)` instead of `.q-btn--flat`.

  Added a `fixBemVarMangling` postprocessor that undoes this mangling with a
  two-pass regex loop, handling nested `var(var(--xxx))` cases and
  multi-modifier selectors spanning whitespace/dots.

  Fixes lightningcss build failures when using preset-wind4 with BEM class names.

## 0.3.6

### Patch Changes

- 1cae035: fix: add type assertions for sub-presets to resolve UnoCSS 66.7.4 strict generic variance; upgrade @unocss/preset-wind3 to @unocss/preset-wind4
- 24cc16b: fix: add html,body height:100% overflow:hidden to QLayout preflights to eliminate unwanted scrollbar

## 0.3.5

### Patch Changes

- 1d5dd58: chore: changeset

## 0.3.4

### Patch Changes

- a35f7e2: fix(preset): fix q-btn rounded

## 0.3.3

### Patch Changes

- 847f4dc: fix(preset): update safelist

## 0.3.2

### Patch Changes

- 60f7e3b: fix: fix theme export

## 0.3.1

### Patch Changes

- d383b41: fix: lightning css and qbtn fixes

## 0.3.0

### Minor Changes

- 6642723: refactor: ai refactor, fixes and features

## 0.2.17

### Patch Changes

- df19b5b: fix(preset): replace @material/material-color-utilities with @poupe/material-color-utilities

## 0.2.16

### Patch Changes

- d692913: fix(preset): set correct rootDir in tsconfig

## 0.2.15

### Patch Changes

- 7984915: chore: update dependencies and fix type errors

## 0.2.14

### Patch Changes

- 3320433: fix(preset): use extendTheme to prevent overwriting default colors

## 0.2.13

### Patch Changes

- 49c3182: fix(preset): fix invalid CSS in QBreadcrumbs

## 0.2.12

### Patch Changes

- 00a9829: feat(preset): update Wind3 preset to Wind4
- 718e9f2: fix(preset): fix QTimeline icon
- 896eba0: fix(preset): do not apply highlighted background to children of QField

## 0.2.11

### Patch Changes

- 1d7b9e1: fix(preset): fix nested filled QField background color

## 0.2.10

### Patch Changes

- e5686cb: fix(preset): remove w-full from QDrawer

## 0.2.9

### Patch Changes

- be02e69: feat(preset): increase q-dialog\_\_title line height

## 0.2.8

### Patch Changes

- 2d45dd1: feat: only round end borders of QDrawer in mobile mode
- f351524: fix(preset): fix QTab QFocusHelper dimensions
- de307d6: fix(preset): fix QTable safelist

## 0.2.7

### Patch Changes

- 09411ee: fix(preset): fix QDialog title line height

## 0.2.6

### Patch Changes

- 34f191b: fix(preset): fix QDialog corner shape
- 05809e7: fix(preset): fix QField\_\_append icon
- 5ab7ebe: fix(preset): fix QEditor background color
- 9d48806: fix(preset): fix QField

## 0.2.5

### Patch Changes

- 10a16b5: fix(preset): fix md3 QDrawer mini border

## 0.2.4

### Patch Changes

- d43c6f4: fix(preset): fix QItem avatar min-width

## 0.2.3

### Patch Changes

- 5a07bb1: fix(preset): fix QDialog radio safelist
- bb33cd2: fix(preset): remove height from q-field\_\_marginal
- 36513ba: fix(preset): fix flex col width
- a721809: fix(preset): fix q-panel
- 1972766: fix(preset): fix QPagination

## 0.2.2

### Patch Changes

- 7861c8a: fix(preset): fix QItem side max width

## 0.2.1

### Patch Changes

- 1d659c4: feat(preset): add shape corner theme variables
- 45b3b7c: chore: update dependencies

## 0.2.0

### Minor Changes

- 53b57fe: feat(preset): make theme colors CSS variables

## 0.1.6

### Patch Changes

- 4ea419f: feat(preset): add transformerDirectives
- 50f92fb: fix(preset): fix QTabs
- 5977622: fix(preset): fix QScrollarea
- 3e3ec4a: fix(preset): various fixes

## 0.1.5

### Patch Changes

- 3aeca1a: fix(preset): set body width in preflight
- 3895f00: fix(preset): add theme color matcher
- 7c074d7: fix(preset): add color safelist
- a7a4f10: fix(preset): various fixes

## 0.1.4

### Patch Changes

- fbaf4b4: fix(preset): fix QBanner and QIcon
- dfa060b: fix(preset): fix QToggle

## 0.1.3

### Patch Changes

- cad1e75: feat(preset): make style an required argument, imported from unocss-preset-quasar/styles

## 0.1.2

### Patch Changes

- 5d2c3ca: fix(preset): fix QSkeleton and QTree

## 0.1.1

### Patch Changes

- a2b6fa3: fix(preset): fix QRouteTab and QToggle

## 0.1.0

### Minor Changes

- c740e59: feat: unocss-preset-quasar
