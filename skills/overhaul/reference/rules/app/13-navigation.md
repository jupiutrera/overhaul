# 13. Navigation: sidebar, tabs, breadcrumbs (NAV)

- **NAV-01** `visual` Always show where the user is (active item, breadcrumbs).
- **NAV-02** `visual` The active item is not marked by color alone.
- **NAV-03** `code` The active tab does not change `font-weight` without reserving the width.
- **NAV-04** `runtime` State is reflected in the URL (filters, tabs, page) and "back" works.
- **NAV-05** `visual` The same action has the same name, icon and position across the app.
- **NAV-06** `visual` Non-universal icons come with text.
- **NAV-07** `code` Padding instead of margin between items.
- **NAV-08** `runtime` `:focus-visible` and a logical tab order.
- **NAV-09** `code` 44×44 px touch target.
- **NAV-10** `runtime` The `<title>` reflects the current view.
- **NAV-11** `code` `z-index` from the token scale.
- **NAV-12** `runtime` After a client-side route change, focus moves to the new view's heading or main region.
- **NAV-13** `runtime` An unknown URL shows a not-found page inside the app's shell, with a way back.
- **NAV-14** `visual` On desktop the main navigation is visible, not folded behind a menu icon. On a phone, four or fewer main destinations stay visible when they fit.
- **NAV-15** `code` `visual` Breadcrumbs show where the page sits in the hierarchy, not the path the user took. The last item is the current page and is not a link.
- **NAV-16** `visual` Help and contact appear in the same place and the same order on every page that has them.
