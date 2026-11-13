// The honest field check: the REAL gallery DOM, rendered with quasar.css and with
// the preset, measuring label/native overlap on every labelled field.
const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
import { readFileSync } from 'node:fs'

const QUASAR = readFileSync(
  'packages/preset/node_modules/quasar/dist/quasar.css',
  'utf8'
)
const PRESET = readFileSync(
  'docs-showcase/gallery-app/dist/assets/index-Ayh54Yk6.css',
  'utf8'
)
const BODY = readFileSync('/tmp/dom/QField.html', 'utf8')

const probe = () => {
  const fields = Array.from(document.querySelectorAll('.q-field--labeled'))
  return fields
    .slice(0, 40)
    .map((f) => {
      const label = f.querySelector('.q-field__label')
      const native = f.querySelector('.q-field__native, .q-field__input')
      if (!label || !native) return null
      const l = label.getBoundingClientRect(),
        n = native.getBoundingClientRect()
      return {
        variant:
          f.className.match(
            /q-field--(filled|outlined|standard|standout)/
          )?.[1] ?? '?',
        overlap: Math.round(
          Math.min(l.bottom, n.bottom) - Math.max(l.top, n.top)
        ),
        labelTop: Math.round(l.top),
        nativeTop: Math.round(n.top),
        controlH: Math.round(
          f.querySelector('.q-field__control')?.getBoundingClientRect()
            .height ?? 0
        ),
        nativeH: Math.round(n.height)
      }
    })
    .filter(Boolean)
}

const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
for (const [name, css] of [
  ['quasar', QUASAR],
  ['preset', PRESET]
]) {
  const p = await b.newPage({ viewport: { width: 1260, height: 900 } })
  await p.setContent(
    `<style>${css}</style><style>body{margin:0;padding:16px}</style>${BODY}`,
    { waitUntil: 'load' }
  )
  await p.waitForTimeout(150)
  const rows = await p.evaluate(probe)
  const overlaps = rows.map((r) => r.overlap)
  const worst = Math.max(...overlaps)
  const overlapping = overlaps.filter((o) => o > 0).length
  console.log(
    `${name.padEnd(8)} fields=${rows.length}  overlapping=${overlapping}  worst=${worst}px  controlH=${[...new Set(rows.map((r) => r.controlH))].join(',')}  nativeH=${[...new Set(rows.map((r) => r.nativeH))].join(',')}`
  )
  await p.close()
}
await b.close()
