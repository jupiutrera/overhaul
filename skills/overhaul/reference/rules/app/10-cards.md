# 10. Cards and containers (CARD)

- **CARD-01** `code` Inner radius = outer radius − padding (if the result is ≤ 0, a square corner).
- **CARD-02** `visual` Cards at the same level share the same radius.
- **CARD-03** `code` Card padding is greater than or equal to the gap between its children.
- **CARD-04** `visual` Space inside a group is smaller than space between groups.
- **CARD-05** `visual` Before adding a divider line, try more space.
- **CARD-06** `code` Layered soft shadows, with a single light source and tinted with the background hue.
- **CARD-07** `code` More elevation means more offset and blur and less opacity (blur ≈ 2× the offset).
- **CARD-08** `code` Do not combine a shadow with a dark solid border: use a 1 px ring (`0 0 0 1px`) at low opacity.
- **CARD-09** `code` Semi-transparent borders.
- **CARD-10** `code` In dark mode, elevation is expressed with a lighter surface.
- **CARD-11** `code` If the whole card is clickable: `cursor: pointer`, hover only inside `@media (hover: hover)`, and visible focus.
- **CARD-12** `code` Hover does not change the size.
- **CARD-13** `code` Images carry `aspect-ratio` and `object-fit: cover`.
- **CARD-14** `code` `isolation: isolate` so `z-index` does not leak.
- **CARD-15** `code` Container queries to adapt its content.
- **CARD-16** `visual` In a row of sibling cards, shared parts (title, figure, list, action) line up across cards whatever the length of the content.
