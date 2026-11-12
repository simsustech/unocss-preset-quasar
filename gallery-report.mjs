// The gallery gate: count what rendered, report what the style actually did.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const SECTIONS = 'docs-showcase/gallery-app/src/examples'
const SHOTS = 'gallery-shots'
const out = { components: [], totals: {} }

const comps = readdirSync(SECTIONS)
for (const c of comps) {
  const files = readdirSync(join(SECTIONS, c)).filter((f) => f.endsWith('.vue'))
  out.components.push({ component: c, examples: files.length })
}
out.totals.components = out.components.length
out.totals.examples = out.components.reduce((n, c) => n + c.examples, 0)
out.totals.screenshots = readdirSync(SHOTS).filter((f) =>
  f.endsWith('.png')
).length
mkdirSync('gallery-report', { recursive: true })
writeFileSync('gallery-report/summary.json', JSON.stringify(out, null, 1))
console.log(
  `${out.totals.components} components, ${out.totals.examples} examples, ${out.totals.screenshots} screenshots`
)
