---
'unocss-preset-quasar': patch
---

Port `q-calendar`'s `.q-disabled-interval`, added by `@quasar/quasar-ui-qcalendar` 5.4.0.

The 5.4 stylesheet states the interval inside `.q-calendar`: the disabled-date
colour token with `!important` on the background, and `pointer-events: none`
on its children. The colour and background are the tokens the preset already
ships (`--q-calendar-disabled-date-color` / `-background`), so the rule reads
them and the scheme flip covers the dark twin, which stays unported with the
rest of the fast path.

`test/app-extensions-coverage.test.ts` compiles the library's own stylesheet and
requires every selector it produces to be emitted; it went red on the two
missing selectors and is green with the port.

The same refresh moves the preset's dependencies to `@unocss/*` 66.14 and
`quasar` 2.36, `sass` 1.108.2, `vitest` 5.1.2, and the root's tooling to
`oxfmt` 0.82 / `oxlint` 1.97 / `@commitlint/*` 21.3. oxfmt 0.82 formats
Markdown, so the ADR and audit documents are reindented where a wrapped line
continued at the left margin — text unchanged.
