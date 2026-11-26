# 18. Loading: skeleton, spinner and progress (LOAD)

- **LOAD-01** `runtime` Skeleton with the real dimensions of the content, not spinners that later push everything down.
- **LOAD-02** `runtime` Do not show a spinner before ~200 ms; once it appears, keep it for at least ~400 ms so it does not flicker.
- **LOAD-03** `runtime` A wait of more than about 10 s shows a progress bar with an estimate and a way to cancel. Shorter waits use a skeleton or a spinner.
- **LOAD-04** `runtime` Optimistic UI for what almost never fails.
- **LOAD-05** `runtime` A button in its loading state keeps its width.
- **LOAD-06** `code` Respect `prefers-reduced-motion`.
- **LOAD-07** `runtime` A request that fails or times out shows what failed and a way to retry, in place of the content it was loading.
