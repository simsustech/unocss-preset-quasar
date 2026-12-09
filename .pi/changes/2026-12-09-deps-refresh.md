# Changes: dependency refresh and the calendar's disabled interval (2026-12-09)

`npm-check-updates -u --target latest` on the root and both workspace manifests,
then the two gates it turned red: oxfmt 0.82 now formats Markdown, and
`@quasar/quasar-ui-qcalendar` 5.4.0 added a selector the preset did not port.

## New files

| File                                    | Description                                                    |
| --------------------------------------- | -------------------------------------------------------------- |
| `.changeset/qcalendar-disabled-interval.md` | Patch changeset: the `.q-disabled-interval` port and the bump. |
| `.pi/changes/2026-12-09-deps-refresh.md` | This recap (`.pi/` is gitignored in this repo).                |

## Modified files (all hunks accepted)

| File                                                    | Lines    | Description                                                                                     |
| ------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `packages/preset/src/app-extensions/qcalendar/rules.ts`  | +12/−0   | Two `yield`s for `.q-calendar .q-disabled-interval` and its `*` child.                          |
| `package.json`                                           | +4/−4    | `@commitlint/*` 21.2.3 → 21.3.0, `oxfmt` 0.71 → 0.82, `oxlint` 1.88 → 1.97.                      |
| `packages/preset/package.json`                           | +13/−13  | `@unocss/*` 66.11 → 66.14, `quasar` 2.35.1 → 2.36.0, `sass` 1.105.1 → 1.108.2, `vitest` 5.0.4 → 5.1.2, `qcalendar` 5.3.1 → 5.4.0, `@types/node` 26.6.5 → 26.6.11. |
| `pnpm-lock.yaml`                                         | +485/−550 | Relock for the above.                                                                          |
| `docs/adr/0010-placeholder-visibility-follows-reference.md` | +3/−3 | Formatting only: wrapped continuation lines indented by oxfmt 0.82.                            |
| `specs/audit/md2-audit.md`                               | +2/−2    | Formatting only: same reindent of a wrapped line.                                              |

`packages/docs/package.json` needed no change — `npm-check-updates` found every
entry already at latest.

## Gates

| Gate                | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| `pnpm run lint`     | exit 0 (warnings only, pre-existing)                             |
| `pnpm run format:check` | exit 0 (`All matched files use the correct format.`)         |
| `pnpm run build`    | exit 0                                                           |
| `pnpm run test`     | exit 0 — 93 files, 510 tests passed                              |

Environment note: this sandbox denies `execve` of ELF binaries stored on the
workspace mount (`EACCES`, the file is `0755`), so `tsc` (TypeScript 7 ships a
native compiler that `tsc.js` execve's) and `esbuild@0.21.5`'s postinstall
cannot run in place. The build was verified by running the same 7.0.2 compiler
from a `/tmp` copy with the package's `tsconfig.json`, and `pnpm install` was
skipped because the lockfile was already current (`Lockfile is up to date`).
