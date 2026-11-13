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
        if (!e) return null
        const b = e.getBoundingClientRect()
        return {
          x: Math.round(b.x),
          y: Math.round(b.y),
          w: Math.round(b.width),
          h: Math.round(b.height)
        }
      }
      const cs = (e, ...k) => {
        if (!e) return null
        const s = getComputedStyle(e)
        return k.reduce((o, key) => ((o[key] = s[key]), o), {})
      }

      // 1. checkbox: does the box overlap its own label?
      const cb = document.querySelector('#QCheckbox .q-checkbox')
      const cbInner = cb?.querySelector('.q-checkbox__inner')
      const cbLabel = cb?.querySelector('.q-checkbox__label')
      const cbSvg = cbInner?.querySelector('.q-checkbox__svg, .q-icon')

      // 2. field: does the floated label collide with the value?
      const field = document.querySelector('#QField .q-field')
      const fLabel = field?.querySelector('.q-field__label')
      const fNative = field?.querySelector('.q-field__native')
      const fControl = field?.querySelector('.q-field__control')

      // 3. button with padding prop
      const padBtn =
        document.querySelector('#QBtn .q-btn[style*="padding"]') ??
        document.querySelector('#QBtn .q-btn')

      return {
        checkbox: {
          box: r(cb),
          inner: r(cbInner),
          label: r(cbLabel),
          glyph: r(cbSvg),
          innerCS: cs(
            cbInner,
            'width',
            'height',
            'marginTop',
            'marginRight',
            'position',
            'top',
            'left'
          ),
          boxCS: cs(
            cb,
            'display',
            'alignItems',
            'paddingInlineStart',
            'gap',
            'fontSize'
          ),
          labelCS: cs(
            cbLabel,
            'marginInlineStart',
            'marginLeft',
            'paddingInlineStart'
          )
        },
        field: {
          control: r(fControl),
          label: r(fLabel),
          native: r(fNative),
          labelCS: cs(
            fLabel,
            'top',
            'left',
            'paddingInlineStart',
            'fontSize',
            'transform',
            'position'
          ),
          controlCS: cs(
            fControl,
            'paddingInline',
            'paddingBlock',
            'minHeight',
            'paddingLeft',
            'paddingRight',
            'paddingTop',
            'paddingBottom'
          ),
          nativeCS: cs(
            fNative,
            'paddingInline',
            'paddingBlock',
            'paddingTop',
            'paddingBottom'
          )
        },
        btn: {
          rect: r(padBtn),
          cs: cs(
            padBtn,
            'padding',
            'paddingInline',
            'paddingBlock',
            'minHeight',
            'height',
            'minWidth',
            'fontSize',
            'lineHeight'
          )
        }
      }
    }),
    null,
    1
  )
)
await b.close()
