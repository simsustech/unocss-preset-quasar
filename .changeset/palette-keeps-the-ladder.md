---
"unocss-preset-quasar": patch
---

Keep the engine's stepped colour ladders when a palette name is shared.

`extendTheme` spread the bare Quasar names (`red: '#f44336'`, `green: …`) over the
consumer's theme, which replaced `preset-wind4`'s record of steps for every name
Quasar also owns. `bg-red-500`, `bg-green-400` and their neighbours then emitted
no CSS at all while `bg-red-8` and `bg-emerald-600` kept working. A name the
consumer holds as a record now gets one merged record — its own steps, the
Quasar `1`–`14` steps and `DEFAULT` for the bare `bg-red` — so both ladders
resolve and the bare colour stays Quasar's.
