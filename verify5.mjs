const PLAY =
  '/home/stefan/Projects/quasar-testing-harness/node_modules/.pnpm/playwright@1.62.1/node_modules/playwright/index.js'
const { chromium } = (await import(PLAY)).default
const b = await chromium.launch({
  args: ['--no-zygote', '--in-process-gpu', '--disable-gpu', '--no-sandbox']
})
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://127.0.0.1:8138/', { waitUntil: 'load', timeout: 90000 })
await p.waitForTimeout(800)
console.log(
  JSON.stringify(
    await p.evaluate(() => {
      const out = []
      for (const f of Array.from(
        document.querySelectorAll('#QField .q-field--labeled')
      )) {
        const label = f.querySelector('.q-field__label')
        const native = f.querySelector('.q-field__native, .q-field__input')
        if (!label || !native) continue
        const lb = label.getBoundingClientRect()
        const nb = native.getBoundingClientRect()
        // overlap of the label's box with the native's box, vertically
        const overlap = Math.round(
          Math.min(lb.bottom, nb.bottom) - Math.max(lb.top, nb.top)
        )
        out.push({
          cls: f.className.replace('q-field ', '').slice(0, 46),
          labelTop: Math.round(lb.top),
          labelBottom: Math.round(lb.bottom),
          nativeTop: Math.round(nb.top),
          nativeBottom: Math.round(nb.bottom),
          overlap,
          controlH: Math.round(
            f.querySelector('.q-field__control')?.getBoundingClientRect()
              .height ?? 0
          )
        })
      }
      return out.slice(0, 8)
    }),
    null,
    1
  )
)
await b.close()
