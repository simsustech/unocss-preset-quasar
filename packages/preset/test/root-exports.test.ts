import { describe, expect, it } from 'vitest'
import * as root from '../src/index.js'
import * as styles from '../src/styles/index.js'

describe('root entry exports', () => {
  it('re-exports every style entry the /styles entry ships', () => {
    // A consumer importing style entries from the package root must be able to
    // pick the same set as one importing from `unocss-preset-quasar/styles`.
    const exportName: Record<string, string> = {
      md3: 'MaterialDesign3',
      md2: 'MaterialDesign2',
      raster: 'Raster',
      unstyled: 'Unstyled'
    }
    for (const entry of styles.QuasarStyleEntries) {
      const name = exportName[entry.name]
      expect(name, `no export name mapped for ${entry.name}`).toBeTruthy()
      expect(root, `root entry lacks ${name}`).toHaveProperty(name)
    }
    expect(root.Raster).toBe(styles.Raster)
  })

  it('lists the same style entries from both entries', () => {
    expect(root.QuasarStyleEntries.map((e) => e.name)).toEqual(
      styles.QuasarStyleEntries.map((e) => e.name)
    )
    expect(root.QuasarStyleEntries.map((e) => e.name)).toContain('raster')
  })
})
