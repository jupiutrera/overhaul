# 23. Page and global layout (PAGE)

- **PAGE-01** `code` A fixed spacing scale (4/8 px), with no stray values.
- **PAGE-02** `code` Maximum content width of 1200–1440 px; do not stretch to full screen.
- **PAGE-03** `code` `100dvh` instead of `100vh` on mobile.
- **PAGE-04** `code` `scrollbar-gutter: stable`.
- **PAGE-05** `code` Breakpoints follow the content, not devices.
- **PAGE-06** `visual` A 60/30/10 color proportion (neutral, secondary, accent), with a single accent reserved for the interactive.
- **PAGE-07** `code` Grays tinted toward the brand hue, not pure gray.
- **PAGE-08** `code` A `z-index` scale with tokens; no 9999.
- **PAGE-09** `code` Respect `prefers-reduced-motion` and the system font size.
- **PAGE-10** `code` Animations of 150–250 ms, using only `transform` and `opacity`, and never `transition: all`.
- **PAGE-11** `runtime` Keyboard focus is visible and in logical order across the app.
- **PAGE-12** `visual` Nothing is communicated by color alone.
