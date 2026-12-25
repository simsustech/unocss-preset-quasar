/**
 * Windows High Contrast forces author colours and removes shadows; Raster's depth
 * is 1px hairlines on `--q-outline-variant`, so restate the two contour roles in
 * the system palette. A global token override has to be media text, not a rule.
 */
export const rasterForcedColorsCss =
  '@media (forced-colors: active){body.quasar-style-raster{--q-outline-variant:CanvasText;--q-separator-color:CanvasText}}'
