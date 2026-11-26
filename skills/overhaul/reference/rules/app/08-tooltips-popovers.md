# 8. Tooltips and popovers (TIP)

- **TIP-01** `runtime` 300–500 ms delay on enter and 0 on exit; subsequent ones are immediate.
- **TIP-02** `runtime` They reposition when they collide with the viewport, and are never clipped by a scrolling or `overflow: hidden` ancestor.
- **TIP-03** `code` `transform-origin` at the trigger element.
- **TIP-04** `visual` `runtime` They do not hide actions or critical information (hover does not exist on touch).
- **TIP-05** `runtime` Mandatory on icon-only buttons.
- **TIP-06** `runtime` They show the full text of truncated content and the absolute date of relative ones.
- **TIP-07** `runtime` A popover closes with Esc and on outside click.
- **TIP-08** `code` `z-index` from the token scale.
- **TIP-09** `runtime` Content shown on hover or focus can be dismissed with Esc without moving the pointer, can itself be hovered, and stays until the user leaves it.
