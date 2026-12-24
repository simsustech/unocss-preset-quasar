/**
 * Raster's measure is built for a pointer: a 28px control and a 30px row are
 * read, not aimed at. On a coarse pointer that measure is hostile — a 28px
 * target is below the 48px floor — and the fix is the *box*, not the type:
 * raising the height to the shared 48dp floor keeps the 12.5px label, the 10px
 * gap and every alignment intact.
 *
 * A token cannot be conditional (the token block states one value per role), so
 * this is the one place the style states a value of its own: `@media` is the
 * only expression a token has no syntax for. It is emitted after the token
 * block, at the same specificity, so the override wins where it applies and the
 * declared token stays the value everything else reads.
 *
 * Coarse is the pointer, not the width: a touch laptop and a phone both take it,
 * a narrow desktop window does not, and a tablet with a trackpad keeps the
 * pointer measure until a finger is used.
 */
export const rasterTouchCss =
  '@media (pointer: coarse){body.quasar-style-raster{--q-control-height:48px;--q-item-min-height:48px}}'
