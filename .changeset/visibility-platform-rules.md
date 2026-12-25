---
'unocss-preset-quasar': patch
---

Responsive visibility (`lt-*`, `gt-*`, breakpoint classes) and orientation classes now emit as
rules carrying `symbols.parent` media wrappers instead of pooled CSS text. Classes whose prefix is
also an engine variant prefix (`sm-hide`, `md-hide`, `lg-hide`, `xl-hide`, `print-only`,
`print-hide`) remain in the small preflight tail because variant matching strips those names before
a rule matcher sees them.
