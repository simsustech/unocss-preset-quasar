---
"unocss-preset-quasar": patch
---

Let an item label carry more than one line.

The item anatomy ellipsizes every `.q-item__label` to one line. Quasar's own `lines` prop (2 and up)
writes `-webkit-line-clamp` inline, which cannot wrap while `white-space: nowrap` stands, so a row
that asked for more lines silently got one — a booking's date range stayed a single ellipsized line
at 390px. A label carrying that clamp now wraps, and `q-item__label--wrap` is the variant for prose
(a comment, a description) that must not be clamped at all. Plain labels keep the one-line default.
