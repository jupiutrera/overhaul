# 14. Header and sticky bars (BAR)

- **BAR-01** `code` `scroll-margin-top` equal to its height for anchor targets.
- **BAR-02** `code` `env(safe-area-inset-*)` for the notch and system bars.
- **BAR-03** `code` `z-index` from the token scale.
- **BAR-04** `code` Fixed height, so it causes no jumps while loading.
- **BAR-05** `runtime` Shadow or border only when content has scrolled underneath.
- **BAR-06** `visual` The action bar is sticky at the bottom in long forms.
- **BAR-07** `runtime` Tabbing never leaves the focused control under a sticky header, footer or cookie bar: `scroll-padding` matches their height.
