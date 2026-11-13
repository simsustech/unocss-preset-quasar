// Every probe resolves Playwright from this module: the environment first, then
// the repo's own node_modules. No probe may name a sibling checkout.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, isAbsolute, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const REPO = resolve(import.meta.dirname, '../..')
export const DIST = resolve(REPO, 'docs-showcase/gallery-app/dist')

const require = createRequire(resolve(REPO, 'package.json'))

/** A package root is a plausible thing to point PLAYWRIGHT_MODULE at; resolve its entry file. */
function moduleEntry(candidate) {
  try {
    return require.resolve(candidate)
  } catch {
    if (!isAbsolute(candidate)) return null
    for (const entry of ['index.js', 'index.mjs', 'index.cjs']) {
      const file = resolve(candidate, entry)
      if (existsSync(file)) return file
    }
    return null
  }
}

/** Where Playwright itself comes from: the env var first, the repo's packages second. */
function resolveModule() {
  const env = process.env.PLAYWRIGHT_MODULE
  if (env) {
    return { label: `${env} (from PLAYWRIGHT_MODULE)`, file: moduleEntry(env) }
  }
  for (const name of ['playwright', 'playwright-core']) {
    for (const from of [REPO, resolve(REPO, 'packages/preset')]) {
      try {
        const file = createRequire(resolve(from, 'package.json')).resolve(name)
        return { label: `${name} (resolved in ${from})`, file }
      } catch {}
    }
  }
  return null
}

/** The chromium revisions this Playwright build asks for, read from its own browsers.json. */
function wantedRevisions(file) {
  const pkgDir = dirname(file)
  for (const p of [
    resolve(pkgDir, 'browsers.json'),
    resolve(pkgDir, '../playwright-core/browsers.json'),
    resolve(pkgDir, '../playwright/browsers.json')
  ]) {
    try {
      const { browsers } = JSON.parse(readFileSync(p, 'utf8'))
      return browsers
        .filter((b) => ['chromium', 'chromium-headless-shell'].includes(b.name))
        .map((b) => `${b.name}-${b.revision}`)
    } catch {}
  }
  return []
}

/**
 * Where the browser revisions live: the env var first, then the cache directories a
 * host actually uses. A directory holding the revisions this build asks for wins,
 * so a stale cache cannot shadow a good one; Playwright's default applies otherwise.
 */
function resolveBrowsers(file) {
  const explicit = process.env.PLAYWRIGHT_BROWSERS_PATH
  const candidates = [
    explicit,
    resolve(homedir(), '.cache/ms-playwright'),
    '/opt/playwright',
    '/ms-playwright'
  ].filter(Boolean)
  const wanted = file ? wantedRevisions(file) : []
  const seen = new Map()
  for (const dir of candidates) {
    try {
      seen.set(dir, readdirSync(dir))
    } catch {}
  }
  if (explicit) return explicit
  for (const [dir, entries] of seen)
    if (wanted.length && wanted.every((w) => entries.includes(w))) return dir
  return null
}

const found = resolveModule()
if (!found) {
  const hint = 'PLAYWRIGHT_MODULE'
  console.error(
    `probe: no Playwright found — set ${hint}=<path or specifier>, e.g. ${hint}=$(node -p "require.resolve('playwright')")`
  )
  process.exit(1)
}

const wanted = found.file ? wantedRevisions(found.file) : []
const browsers = resolveBrowsers(found.file)
if (browsers) process.env.PLAYWRIGHT_BROWSERS_PATH = browsers

const target = found.file
  ? pathToFileURL(found.file).href
  : process.env.PLAYWRIGHT_MODULE
const { default: pw } = await import(target)
export const chromium = pw.chromium

const version = (() => {
  try {
    return JSON.parse(
      readFileSync(resolve(dirname(found.file), 'package.json'), 'utf8')
    ).version
  } catch {
    return '?'
  }
})()

// One comment line per run, so a failure can be attributed to an environment.
console.log(
  `# playwright ${version} via ${found.label}; browsers ${browsers ?? 'playwright default'}` +
    (wanted.length ? ` (wants ${wanted.join(', ')})` : '')
)

/** Chrome flags that a kernel sandbox needs; a launch without them fails at GPU init. */
export const SANDBOX_ARGS = [
  '--no-zygote',
  '--in-process-gpu',
  '--disable-gpu',
  '--no-sandbox'
]

/** The gallery build's single hashed stylesheet, whatever hash the last build emitted. */
export function presetCssPath() {
  const dir = resolve(DIST, 'assets')
  const hits = existsSync(dir)
    ? readdirSync(dir).filter((f) => /^index-.*\.css$/.test(f))
    : []
  if (hits.length !== 1) {
    console.error(
      `probe: expected exactly one dist/assets/index-*.css, found ${hits.length}` +
        (hits.length ? `: ${hits.join(', ')}` : '') +
        ' — run `cd docs-showcase/gallery-app && pnpm run build`'
    )
    process.exit(1)
  }
  return resolve(dir, hits[0])
}

export const readPresetCss = () => readFileSync(presetCssPath(), 'utf8')
export const QUASAR_CSS = resolve(
  REPO,
  'packages/preset/node_modules/quasar/dist/quasar.css'
)
