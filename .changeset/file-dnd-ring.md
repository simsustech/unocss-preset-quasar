---
'unocss-preset-quasar': patch
---

The file drop area (`.q-file__dnd`) draws its dashed drag-over ring again. The minifier had folded `outline: 1px dashed currentColor` into a malformed `outline-color` longhand without restating width and style, so `outline-style` stayed `none` and the ring never rendered; width (`1px`) and style (`dashed`) are now declared alongside it, as the uploader's drop area already did.
