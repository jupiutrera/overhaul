# 5. Checkbox, radio and switch (CHK)

- **CHK-01** `runtime` Clicking the label activates the control; better still, the whole row does.
- **CHK-02** `code` 44×44 px touch target through a pseudo-element.
- **CHK-03** `code` `cursor: pointer` and `user-select: none` on the label.
- **CHK-04** `code` Visible `:focus-visible`.
- **CHK-05** `visual` State is not communicated by color alone (check mark, switch position).
- **CHK-06** `code` The default value is the safest one.
- **CHK-07** `code` Animation of 150–250 ms, using only `transform` and `opacity`.
- **CHK-08** `runtime` A switch applies its change instantly; if it needs "Save", use a checkbox.
- **CHK-09** `visual` A choice among fewer than five options shows them all as radio buttons. A select is for longer lists.
