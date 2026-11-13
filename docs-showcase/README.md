# docs-showcase — the Raster gallery

Renders **Quasar's own documentation examples** with the Raster style, so a style
claim can be checked against 318 real examples instead of a mock-up.

## Why it exists

A style that only looks right on a hand-drawn screen is a skin. The only honest
gate is the markup Quasar's docs already ship: every button variant, all six
field designs, the tables with selection and expansion, the overlays. If Raster
survives that, it is a style; if it does not, the gallery says which component
failed.

## How it is built

```
quasar/                      sparse clone of quasarframework/quasar (docs + ui)   [gitignored]
gallery-app/                 Vite + Vue + UnoCSS, the preset as an app would use it
  src/examples/              318 examples copied from quasar/docs/src/examples   [gitignored]
  src/App.vue                the gallery shell (uses the Raster tokens)
  src/main.js                global component registration, icon mapper
  src/icon-map.mjs           Material ligature name -> MDI name
  src/icons.node.mjs         the safelist scanner (build-time only)
  vite.config.js             the preset, the safelist, the Quasar Sass vars
shot-gallery.mjs             one PNG per section, light + dark
gallery-shots/               the output                                       [gitignored]
```

### Three things that had to be solved, all of them real Quasar-app problems

1. **Components are not registered by `use(Quasar)` alone.** The docs examples
   compile to `resolveComponent('q-btn')`, so a markup-only app needs the
   components registered globally. `main.js` does that from the package exports.
2. **Quasar's Sass variables.** 135 examples carry `<style lang="sass">` with
   `$grey-5` / `$primary`. `vite.config.js` maps the handful they use before the
   compile, so nothing else in those files changes.
3. **Icons.** The examples write Material ligature names (`icon="eco"`), and MDI
   has no `eco`. `icon-map.mjs` translates name -> MDI, and `icons.node.mjs`
   safelists every class the examples can reach — including the dynamic
   `:icon="icons[i]"` ones, which are string arrays in the script block.

## Running it

```sh
cd docs-showcase
git clone --depth 1 --filter=blob:none --sparse https://github.com/quasarframework/quasar.git quasar
git -C quasar sparse-checkout set docs ui
node copy-examples.mjs          # or: cp -r quasar/docs/src/examples/* gallery-app/src/examples/
cd gallery-app && pnpm install && pnpm exec vite build
node ../shot-gallery.mjs        # writes gallery-shots/, 84 PNGs
```

`gallery-app` needs `sass-embedded` (the examples' own `<style lang="sass">`).

The probes at the repo root are the re-runnable gates (`gallery-gate`,
`spacing-audit`, `ref-diff`, `field-real`, `shot-gallery`, …). They find
Playwright through the environment, never through a sibling checkout:
`PLAYWRIGHT_MODULE` points at the module and `PLAYWRIGHT_BROWSERS_PATH` at the
browser revisions; `probes/README.md` has the one-line install.

## What it proved

- **393 `.q-btn`, 156 `.q-field`, 77 `.q-item`, 46 `.q-card`, 7 `.q-table`
  instances render** across 41 components and 230 curated examples.
- **`--q-btn-radius` resolves to 3px** and the body font to `Geist`: the preset's
  Raster entry is what the markup is drawn with, not Quasar's own CSS.
- **0 console errors the gallery can cause**, in light and dark. Three
  third-party hosts (`fonts.bunny.net`, `cdn.quasar.dev`, `youtube.com`) are
  unreachable from a kernel sandbox because their TLS is intercepted and the
  proxy's certificate is untrusted; `gallery-gate.mjs` names them instead of
  failing on them, and `--insecure-tls` accepts the certificate so the gate can
  prove the Geist woff2 really loads (5 files, measured).
- The screenshots are the evidence. `gallery-shots/light-07-QCard.png` shows the
  card, `dark-11-QTable.png` the table in the dark scheme, and so on.

## What it caught (every one a real defect, fixed in the preset)

| Symptom in the gallery                               | Cause                                                                       | Fix                                                                                                                                   |
| ---------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Every control 200px wide, glyphs empty               | the icons resolved to `none`, and a `@hug`/width rule read an undefined var | icon mapper wired through `config.iconMapFn`, took `(icon: string)` not `({name})`                                                    |
| Buttons in Roboto while fields were Geist            | `q-body` hardcoded `Roboto` in `core/typography/rules.ts`                   | rule now reads `var(--q-font-family, …)`                                                                                              |
| Gallery rendered as unstyled HTML                    | the gallery shell had no stylesheet                                         | `.rg-*` block using Raster tokens                                                                                                     |
| `quasar` resolved to the server build (plugins only) | alias pointed at the package root; the `node` condition wins                | alias to `quasar.client.js`                                                                                                           |
| Checkbox glyph clipped                               | `q-checkbox__inner` is 18px, `.q-icon` reads `--q-comp-icon`                | `__icon` gets a scoped `font-size: 0.5em`, and `__bg` fills the 18px box (`packages/preset/src/components/checkbox/rules.ts:136-180`) |
