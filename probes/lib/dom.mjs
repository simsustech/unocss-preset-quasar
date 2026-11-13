// The gallery's real markup, captured once into probes/.cache/dom, so the
// comparison probes can re-render the same DOM under both sheets with no server
// of their own and no /tmp handoff.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { chromium, DIST, REPO, SANDBOX_ARGS } from './playwright.mjs'

export const DOM_DIR = resolve(REPO, 'probes/.cache/dom')
export const LIST = join(DOM_DIR, 'list.txt')

/** The sections ref-diff and field-real compare; ids match the gallery's anchors. */
export const SECTIONS = [
  'QBtn',
  'QField',
  'QCheckbox',
  'QToggle',
  'QItem',
  'QSelect',
  'QInput'
]

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2'
}

/** Serve the built gallery on a port the kernel hands us, so nothing collides. */
async function serve() {
  const srv = createServer(async (q, r) => {
    const path = q.url === '/' ? '/index.html' : q.url.split('?')[0]
    try {
      const buf = await readFile(join(DIST, path))
      r.writeHead(200, {
        'content-type': TYPES[extname(path)] || 'application/octet-stream'
      })
      r.end(buf)
    } catch {
      r.writeHead(404)
      r.end('')
    }
  })
  await new Promise((r) => srv.listen(0, '127.0.0.1', r))
  return { srv, port: srv.address().port }
}

/** Capture each section's markup with the gallery's own chrome stripped out. */
export async function extractDom({ force = false, log = console.log } = {}) {
  if (!force && existsSync(LIST))
    return { dir: DOM_DIR, sections: SECTIONS, fresh: false }
  const { srv, port } = await serve()
  const browser = await chromium.launch({ args: SANDBOX_ARGS })
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 }
    })
    await page.goto(`http://127.0.0.1:${port}/`, {
      waitUntil: 'load',
      timeout: 90000
    })
    await page.waitForTimeout(800)
    mkdirSync(DOM_DIR, { recursive: true })
    const ids = []
    for (const id of SECTIONS) {
      const html = await page.evaluate((sel) => {
        const sec = document.querySelector(`#${sel}`)
        if (!sec) return ''
        const clone = sec.cloneNode(true)
        for (const h of clone.querySelectorAll('.rg-sh, .rg-exh, .rg-anchor'))
          h.remove()
        return clone.innerHTML
      }, id)
      if (!html) {
        console.error(`dom: section #${id} is missing from the built gallery`)
        process.exit(1)
      }
      writeFileSync(join(DOM_DIR, `${id}.html`), html)
      ids.push(id)
      log(id, html.length, 'bytes')
    }
    writeFileSync(LIST, ids.join('\n') + '\n')
    return { dir: DOM_DIR, sections: ids, fresh: true }
  } finally {
    await browser.close()
    srv.close()
  }
}

export const ensureDom = () => extractDom({})
