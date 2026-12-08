---
'unocss-preset-quasar': patch
---

Safelist the option group the Dialog plugin's `options` mode renders.

`$q.dialog({ options })` builds a QOptionGroup inside Quasar's own JS
(`DialogPluginComponent` → `getOptions`), and its `type` is `radio`, `checkbox` or
`toggle` (Quasar's `Dialog.json`, `options.definition.type`). A dialog is a call,
not a tag, so neither the group nor the control it holds appears in any source the
extractor reads — and `pluginSafelistMap.Dialog` carried only `q-dialog`. The
dialog's chrome rendered; its options did not.

Measured in petboarding (2026-12-08, admin accounts table, "add role" dialog):
four roles listed as unlabelled block text, no ring and no selected state. The
built sheet carried `q-checkbox__inner` 22 times — from a template that names
`<q-checkbox>` — and `q-radio__inner` zero times, though Quasar renders both from
the same factory. `.invisible` was in the sheet, so the native input was hidden and
the dialog was clickable but showed nothing: a 40×40 `.q-radio__inner` measured
`width: 0`.

With `q-option-group`, `q-radio`, `q-checkbox` and `q-toggle` on the Dialog
plugin's map, the same markup emits `.q-radio__inner` as a 40×40 ring with its
checked dot, and the group's inline layout. Four entries are enough: each base
yields its whole family from the component's own rule (`.q-radio__inner`,
`__inner--truthy`, `__bg`, `__label`, `__native`, `--dense`, `--dark`).

Cost, for an app that declares `Dialog` and names none of these components:
1.5 kB gzipped (12990 → 14536 B on the dialog sheet); in petboarding's app sheet
335166 → 345674 B raw, 53248 → 54576 B gzipped. The same trade ADR 0021 took for
the role utilities: the family is what `options.type` is documented to accept.

Verified: `emission.test.ts` gained a case that fails before this change (all four
selectors missing) and passes after; the full preset suite (93 files, 510 tests),
`pnpm build`, `pnpm lint`, `pnpm format:check` clean; the parity report runs
unchanged. Proved end to end by building petboarding against this preset locally:
before/after screenshots of the same QOptionGroup markup in
`.pi/evidence/role-add-dialog-unocss/` of that repository.
