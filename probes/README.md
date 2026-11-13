# probes/

The re-runnable gates. Each is a standalone script at the repo root; none of them
takes an absolute path from another checkout, and none writes its input to `/tmp`.

```sh
# once, or whenever the pin moves
PLAYWRIGHT_MODULE=... PLAYWRIGHT_BROWSERS_PATH=... node gallery-gate.mjs
```

## The environment contract

| Variable                   | Meaning                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `PLAYWRIGHT_MODULE`        | Path or specifier of the Playwright module to use. Unset: resolved from the repo's packages. |
| `PLAYWRIGHT_BROWSERS_PATH` | Directory holding the `chromium-*` revisions. Unset: the resolver finds a matching cache.    |

`lib/playwright.mjs` resolves both, prints one `#` line naming what it found, and
exits with **one** message naming the variable to set when it finds nothing. A
browser cache is only accepted when it holds the revisions this Playwright build
asks for (read from its own `browsers.json`), so a stale cache cannot shadow a
good one and the failure message is Playwright's own, not a mystery `ENOENT`.

A kernel sandbox needs the flags in `SANDBOX_ARGS` (`--no-zygote
--in-process-gpu --disable-gpu --no-sandbox`); every probe passes them.

```sh
# the pin the branch was proven against, installed outside the repo
npm i --prefix /tmp/pw playwright@1.62.1
PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers /tmp/pw/node_modules/.bin/playwright install chromium
export PLAYWRIGHT_MODULE=/tmp/pw/node_modules/playwright/index.js
export PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers
```

## The gallery has to be built first

Every probe reads `docs-showcase/gallery-app/dist`. The stylesheet name carries a
build hash, so `lib/playwright.mjs` globs `dist/assets/index-*.css` and refuses to
run when there is not exactly one match — re-hardcoding a hash is how the probes
went stale once already.

```sh
cd docs-showcase/gallery-app && pnpm run build
```

## The probes

| Probe                              | What it is                                                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `gallery-gate.mjs`                 | The gate: 41 sections, 230 examples, the Raster tokens, both schemes, no error of ours. `--insecure-tls` also proves the Geist woff2 loads. |
| `spacing-audit.mjs`                | 622 controls: any pair of siblings that collide, any control under 24px.                                                                    |
| `extract-dom.mjs` / `ref-real.mjs` | Capture the gallery's real markup into `probes/.cache/dom` (gitignored).                                                                    |
| `ref-diff.mjs`                     | Re-render that markup under `quasar.css` and under the preset, diff the box metrics.                                                        |
| `field-real.mjs`                   | Label/native overlap on every labelled field, both sheets.                                                                                  |
| `shot-gallery.mjs`                 | One PNG per section, light + dark, into `gallery-shots/`.                                                                                   |
| the rest                           | One-off measurements kept because they produced a number the docs quote.                                                                    |

`ref-diff.mjs` and `field-real.mjs` extract the DOM themselves when
`probes/.cache/dom` is missing, so they run from a cold checkout with no manual
step. `measure.mjs`, `probe3.mjs`, `gutter-check.mjs` and `verify5.mjs` still
expect a gallery dev server on `127.0.0.1:8138`.

Servers bind port `0` (the kernel's choice), so two probes never fight over a
port and a stale listener cannot make a run look like a defect.
