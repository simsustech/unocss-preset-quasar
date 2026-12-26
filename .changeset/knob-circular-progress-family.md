---
'unocss-preset-quasar': patch
---

A `<q-knob>` sheet now carries the QCircularProgress family it renders. QKnob's root element is a `.q-circular-progress`, and its width, height and svg sizing live in that family's rules; scraping only QKnob's own files left the knob 0×0 on a fresh dev load or in an app that mentions no circular-progress class (`knob-family.test.ts`).
