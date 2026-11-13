// The two real bugs, measured in the REAL gallery DOM.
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
      const r = (e) => {
        const b = e.getBoundingClientRect()
        return [Math.round(b.width), Math.round(b.height)]
      }
      const cs = (e, ...k) => {
        const s = getComputedStyle(e)
        return Object.fromEntries(
          k.map((x) => [x.replace(/-/g, ''), s.getPropertyValue(x)])
        )
      }

      const btn = document.querySelector('#QBtn .q-btn')
      const fh = btn?.querySelector('.q-focus-helper')
      const btnCS = cs(btn, 'position', 'display', 'height')
      const fhCS = fh
        ? cs(fh, 'position', 'top', 'left', 'width', 'height', 'inset')
        : null
      const btnParent = btn?.parentElement
      const parentCS = btnParent
        ? cs(btnParent, 'position', 'display', 'height')
        : null

      const icon = document.querySelector('#QBtn .q-icon')
      const iconCS = icon
        ? cs(icon, 'font-size', 'line-height', 'width', 'height', 'display')
        : null

      const cb = document.querySelector('#QCheckbox .q-checkbox')
      const cbIcon = cb?.querySelector('.q-checkbox__svg, .q-icon')
      const cbIconCS = cbIcon
        ? cs(cbIcon, 'font-size', 'line-height', 'width', 'height')
        : null
      const cbInner = cb?.querySelector('.q-checkbox__inner')

      return {
        btn: { box: btn ? r(btn) : null, ...btnCS, parent: parentCS },
        focusHelper: fh ? { box: r(fh), ...fhCS } : 'absent',
        icon: { box: icon ? r(icon) : null, ...iconCS },
        checkboxIcon: { box: cbIcon ? r(cbIcon) : null, ...cbIconCS },
        checkboxInner: cbInner
          ? { box: r(cbInner), ...cs(cbInner, 'font-size', 'width', 'height') }
          : null
      }
    }),
    null,
    1
  )
)
await b.close()
