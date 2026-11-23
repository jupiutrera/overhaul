# 3. Inputs and text fields (INP)

- **INP-01** `visual` The label is always visible; a placeholder is not a label.
- **INP-02** `visual` The label sits closer to its own field than to the previous field.
- **INP-03** `code` 16 px or more on mobile to avoid the iOS zoom.
- **INP-04** `visual` Same height as adjacent buttons.
- **INP-05** `visual` Width suggests the expected length (a postal code is short).
- **INP-06** `code` Correct input type and `autocomplete` (numeric keypad, email, password managers).
- **INP-07** `code` Always allow paste, including passwords and codes.
- **INP-08** `runtime` Accept flexible formats (spaces in phone numbers, IBAN) and normalize behind the scenes.
- **INP-09** `runtime` Validate on blur, not while typing and not only on submit.
- **INP-10** `runtime` The error sits next to the field and says what is wrong and how to fix it.
- **INP-11** `runtime` Reserve the space for the error or help message so it does not shift the layout.
- **INP-12** `visual` Errors are not communicated by color alone: add an icon or text.
- **INP-13** `code` The error or focus border does not change the size (`outline` or `box-shadow`).
- **INP-14** `code` `:focus-visible` with a ring that follows the radius.
- **INP-15** `code` Semi-transparent borders so they work on any background.
- **INP-16** `visual` Disabled is not just opacity.
- **INP-17** `code` Inner radius = outer radius − padding when it holds nested elements (a button inside the input, chips).
