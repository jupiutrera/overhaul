# 24. Dark mode, cross-cutting (DARK)

Applies only when the project ships a dark theme. Do not add a dark theme to a project that has none unless the user asks for it.

- **DARK-01** `visual` Redesign the palette; do not invert it.
- **DARK-02** `code` Elevation is expressed with lighter surfaces, not shadows.
- **DARK-03** `visual` Desaturated accents, because they vibrate on a dark background.
- **DARK-04** `code` Text with one step less weight or contrast.
- **DARK-05** `code` Disable transitions while the theme switches.
- **DARK-06** `code` Declare `color-scheme` so scrollbars and native controls follow.
