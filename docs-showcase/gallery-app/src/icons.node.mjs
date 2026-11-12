// Node-only: every `i-mdi-*` class the docs examples can reach, for the
// build's safelist. A dynamic :icon="icons[i]" reads a string array in the
// script block, so every quoted token in a file is a candidate.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { toMdi } from './icon-map.mjs'

export function iconClasses(exampleDir, mdi) {
  const out = new Set()
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(path)
        continue
      }
      if (!path.endsWith('.vue')) continue
      for (const match of readFileSync(path, 'utf8').matchAll(
        /["']([a-z][a-z0-9_-]{2,30})["']/g
      )) {
        const resolved = toMdi(match[1], mdi)
        if (resolved !== null) out.add(`i-mdi-${resolved}`)
      }
    }
  }
  walk(exampleDir)
  return [...out]
}
