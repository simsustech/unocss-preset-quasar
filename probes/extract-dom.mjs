// Capture the gallery's real markup into probes/.cache/dom, for the comparison
// probes. Run after every gallery build; ref-diff and field-real do it for you.
import { extractDom } from './lib/dom.mjs'

const { dir, sections } = await extractDom({ force: true })
console.log(`${sections.length} sections captured in ${dir}`)
