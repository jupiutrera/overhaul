# 4. Forms as a whole (FORM)

- **FORM-01** `visual` Space inside a group of fields is smaller than space between groups.
- **FORM-02** `runtime` Never clear what the user typed after an error.
- **FORM-03** `runtime` Warn before leaving with unsaved changes.
- **FORM-04** `runtime` Do not disable "Submit" without an explanation.
- **FORM-05** `runtime` Disable submission after the first click.
- **FORM-06** `visual` Long forms have a sticky action bar at the bottom.
- **FORM-07** `visual` A single primary action.
- **FORM-08** `runtime` Confirm success discreetly and errors persistently.
- **FORM-09** `code` The default value is the safest and the most common one.
- **FORM-10** `runtime` Logical tab order.
- **FORM-11** `runtime` After a failed submit, focus moves to the first invalid field or to an error summary that links to each one, and each error is tied to its field with `aria-describedby`.
- **FORM-12** `runtime` A process never asks again for something already entered in it, and no step needs information the user can only find on another screen.
- **FORM-13** `visual` Required and optional fields are marked one way across the product; when most are required, mark the optional ones.
- **FORM-14** `visual` Fields run in one column. Only the parts of one value share a row: city and postcode, expiry date and security code.
- **FORM-15** `visual` Labels sit above their fields, where they stay visible while the user types.
- **FORM-16** `visual` Every field is needed to finish the task at hand. What is optional, can be worked out or can wait is removed, and a person's name is one field.
- **FORM-17** `visual` In a form on a page, the submit button sits under the fields, aligned with their left edge, and Cancel is quieter: a link or a plain button.
- **FORM-18** `runtime` A submission that commits money, a legal agreement or the deletion of the user's data can be reviewed and corrected before it is final, or undone after.
