# 7. Modals and dialogs (MODAL)

- **MODAL-01** `runtime` They close with Esc and on outside click, unless there is unsaved data.
- **MODAL-02** `runtime` Do not stack one modal on another.
- **MODAL-03** `code` Maximum width of 480–600 px for forms.
- **MODAL-04** `code` `overscroll-behavior: contain`.
- **MODAL-05** `code` Reserve the scrollbar gap (`scrollbar-gutter: stable`) so the background does not jump when it opens.
- **MODAL-06** `visual` Buttons carry the name of the action.
- **MODAL-07** `runtime` Initial focus never lands on the destructive button.
- **MODAL-08** `runtime` Confirmation is reserved for the irreversible; everything else gets undo. Always confirming breeds dialog blindness.
- **MODAL-09** `runtime` Typing the resource name is kept for deletions that are both rare and impossible to undo.
- **MODAL-10** `visual` A single primary action.
- **MODAL-11** `code` It enters from the center, from scale 0.9–0.95 with opacity, in 150–250 ms, and exits faster with the same ease-out curve; a sheet slides from its own edge instead.
- **MODAL-12** `code` Inner radius = outer radius − padding for nested content.
- **MODAL-13** `code` Maximum elevation: more blur and offset, less opacity.
- **MODAL-14** `code` `100dvh` and `env(safe-area-inset-*)` when it fills the screen on mobile.
- **MODAL-15** `runtime` Focus is trapped inside and returns to the trigger on close.
- **MODAL-16** `visual` A task that needs neither interruption nor protected focus happens inline or in a side panel, not in a modal.
- **MODAL-17** `visual` Dialog buttons keep one order across the product: the order of the platform most of its users are on.
- **MODAL-18** `runtime` No dialog opens by itself before the user has done anything on the page, and none interrupts a payment or another task in progress with something unrelated to it.
