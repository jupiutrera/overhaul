# 9. Toasts, alerts and inline messages (TOAST)

- **TOAST-01** `runtime` Important errors do not go in toasts that disappear.
- **TOAST-02** `runtime` Success is communicated discreetly and errors persistently.
- **TOAST-03** `runtime` Offer "Undo" after reversible destructive actions (about 10 s).
- **TOAST-04** `runtime` They are not inserted on top of what the user is reading or about to press.
- **TOAST-05** `runtime` Inline messages have their space reserved so they do not shift the text.
- **TOAST-06** `visual` Semantic colors are not reused for anything else, and always come with an icon or text.
- **TOAST-07** `visual` The message says what is happening and how to fix it.
- **TOAST-08** `code` `env(safe-area-inset-*)` on mobile.
- **TOAST-09** `code` Enter and exit with `ease-out`, and exit faster.
- **TOAST-10** `runtime` Toasts and status messages are announced through a polite live region (`role="status"`) without taking focus; blocking errors use `role="alert"`.
- **TOAST-11** `runtime` A message that dismisses itself pauses its timer on hover, on focus and while the tab is hidden.
