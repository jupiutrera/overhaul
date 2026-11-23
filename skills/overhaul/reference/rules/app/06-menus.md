# 6. Menus, dropdowns and selects (MENU)

- **MENU-01** `code` Padding instead of margin between items, so there are no dead zones without a click target.
- **MENU-02** `code` `transform-origin` at the button that opens it.
- **MENU-03** `code` It enters from scale 0.9–0.95 with opacity, never from 0.
- **MENU-04** `code` `ease-out` on enter, `ease-in` on exit, and the exit is faster.
- **MENU-05** `runtime` It repositions when it collides with the viewport edge.
- **MENU-06** `runtime` Submenus use a "safe triangle" so they do not close when the pointer moves diagonally.
- **MENU-07** `runtime` It closes with Esc and on outside click.
- **MENU-08** `runtime` Keyboard navigable, with no animation during keyboard navigation.
- **MENU-09** `visual` Destructive items are separated, last, and red.
- **MENU-10** `visual` Non-universal icons are accompanied by text.
- **MENU-11** `code` Item inner radius = menu radius − padding.
- **MENU-12** `code` Layered soft shadows, or a 1 px ring at low opacity instead of a solid border.
- **MENU-13** `code` In dark mode, a lighter surface instead of a shadow.
- **MENU-14** `code` `z-index` from the token scale.
- **MENU-15** `code` `overscroll-behavior: contain` when it scrolls.
