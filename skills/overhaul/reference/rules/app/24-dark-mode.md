# 24. Dark mode, cross-cutting (DARK)

Applies only when the project ships a dark theme. Do not add a dark theme to a project that has none unless the user asks for it.

- **DARK-01** `visual` Redesign the palette; do not invert it.
- **DARK-02** `code` Elevation is expressed with lighter surfaces, not shadows.
- **DARK-03** `visual` Desaturated accents, because they vibrate on a dark background.
- **DARK-04** `code` Light text on dark looks heavier: heavy and display weights drop one step and pure white is avoided, while thin faces at body size gain a step, and a little extra tracking and leading helps both.
- **DARK-05** `code` Disable transitions while the theme switches.
- **DARK-06** `code` Declare `color-scheme` so scrollbars and native controls follow.
- **DARK-07** `visual` Hover, pressed, selected, focus and disabled states and every divider are checked in each theme; a value tuned in light is not assumed to work in dark.
