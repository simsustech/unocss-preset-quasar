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
      // every q-gutter container on the page, and the vertical rhythm of its children
      for (const g of Array.from(
        document.querySelectorAll('[class*="q-gutter"]')
      ).slice(0, 10)) {
        const kids = Array.from(g.children)
        if (kids.length < 2) continue
        const ys = kids
          .slice(0, 5)
          .map((k) => Math.round(k.getBoundingClientRect().top))
        const gaps = ys.slice(1).map((y, i) => y - ys[i])
        out.push({
          cls: g.className.slice(0, 26),
          display: getComputedStyle(g).display,
          n: kids.length,
          ys,
          gaps
        })
      }
      return out
    }),
    null,
    1
  )
)
await b.close()
