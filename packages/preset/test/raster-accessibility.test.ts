import { describe, it, expect } from 'vitest'
import { createGenerator } from 'unocss'
import { QuasarPreset, QuasarStyleEntries } from '../src/index.js'

const md3 = QuasarStyleEntries.find((entry) => entry.name === 'md3')!
const raster = QuasarStyleEntries.find((entry) => entry.name === 'raster')!

async function sheet(styles = [md3, raster]): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ styles, rasterFonts: 'none' })]
  })
  return (await gen.generate('q-btn q-field q-chip')).css
}

async function baselineSheet(): Promise<string> {
  const gen = await createGenerator({
    presets: [QuasarPreset({ style: raster, rasterFonts: 'none' })]
  })
  return (await gen.generate('q-btn q-field q-chip')).css
}

describe('Raster touch measure', () => {
  it('raises controls, rows, fields and chips on a coarse pointer', async () => {
    expect(await sheet()).toContain(
      '@media (pointer: coarse){body.quasar-style-raster{--q-control-height:48px;--q-item-min-height:48px;--q-field-control-height:48px;--q-field-control-height-dense:48px;--q-chip-min-height:32px}}'
    )
  })

  it('keeps the fine-pointer field and chip tokens unchanged', async () => {
    const css = await sheet()
    expect(css).toMatch(
      /body\.quasar-style-raster\s*\{[^}]*--q-field-control-height:\s*28px/
    )
    expect(css).toMatch(
      /body\.quasar-style-raster\s*\{[^}]*--q-chip-min-height:\s*20px/
    )
  })

  it('applies the touch measure when Raster is the single baseline style', async () => {
    const css = await baselineSheet()
    expect(css).toContain(
      '@media (pointer: coarse){body{--q-control-height:48px;--q-item-min-height:48px;--q-field-control-height:48px;--q-field-control-height-dense:48px;--q-chip-min-height:32px}}'
    )
    expect(css).not.toContain('body.quasar-style-raster{--q-control-height')
  })

  it('emits no Raster touch block when the style is not listed', async () => {
    const css = await sheet([md3])
    expect(css).not.toContain(
      'body.quasar-style-raster{--q-control-height:48px'
    )
  })
})

describe('Raster forced colours', () => {
  it('restates the two contour roles in the system palette', async () => {
    expect(await sheet()).toContain(
      '@media (forced-colors: active){body.quasar-style-raster{--q-outline-variant:CanvasText;--q-separator-color:CanvasText}}'
    )
  })

  it('restates the contours when Raster is the single baseline style', async () => {
    expect(await baselineSheet()).toContain(
      '@media (forced-colors: active){body{--q-outline-variant:CanvasText;--q-separator-color:CanvasText}}'
    )
  })

  it('emits the block only when Raster is listed', async () => {
    expect(await sheet([md3])).not.toContain('CanvasText')
  })
})

describe('Raster state layers', () => {
  it('keeps the documented opacities in the Raster typography tokens', () => {
    expect(raster.tokens.typography.hoverOpacity).toBe('0.06')
    expect(raster.tokens.typography.focusOpacity).toBe('0.10')
    expect(raster.tokens.typography.pressedOpacity).toBe('0.12')
    expect(raster.tokens.typography.draggedOpacity).toBe('0.14')
  })
})
