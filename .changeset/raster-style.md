---
'unocss-preset-quasar': minor
---

Add a fourth style entry, `Raster`: dense contours, Geist type, and depth only where something floats.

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
