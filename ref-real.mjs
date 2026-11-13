// The honest comparison's input: take the REAL DOM out of the gallery, strip the
// gallery's own chrome, and keep it in probes/.cache/dom so ref-diff and
// field-real re-render it under both sheets. Re-run after every gallery build.
import { chromium } from './probes/lib/playwright.mjs'
import { DOM_DIR, extractDom, SECTIONS } from './probes/lib/dom.mjs'

const { dir, sections } = await extractDom({ force: true })
console.log(`${sections.length}/${SECTIONS.length} sections captured in ${dir}`)
console.log(`${dir}/list.txt`)
