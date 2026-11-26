# 21. Text: headings, paragraphs and links (TEXT)

- **TEXT-01** `code` Lines of body text hold 80 characters at most, with about 65 as the usual measure (`max-width: 65ch`).
- **TEXT-02** `code` Line height inverse to size: 1.4–1.6 for body and 1.1–1.25 for headings.
- **TEXT-03** `code` Negative tracking on large headings (−0.01 to −0.03em) and positive on small uppercase.
- **TEXT-04** `visual` A heading sits closer to what it heads than to what precedes it (top margin > bottom margin).
- **TEXT-05** `code` `text-wrap: balance` on headings and `pretty` on paragraphs.
- **TEXT-06** `visual` Hierarchy is marked with weight and color before size; 2–3 text colors are enough.
- **TEXT-07** `code` A scale with a fixed ratio, and at most 2 families.
- **TEXT-08** `code` Minimum 12 px, body of 14–16 px, and weights of 400 or more.
- **TEXT-09** `code` Text aligned left, never justified.
- **TEXT-10** `code` Sizes in `rem` from a fixed scale; borders in `px`. Fluid sizing with `clamp()` belongs to landings: in an app the same role must measure the same in every pane.
- **TEXT-11** `visual` Minimum contrast of 4.5:1, without reaching pure black on pure white.
- **TEXT-12** `visual` Links inside a paragraph are underlined; color alone is not enough.
- **TEXT-13** `runtime` Absolute dates next to relative ones ("3 h ago").
- **TEXT-14** `runtime` Counts use the language's plural forms, and numbers, dates and currency use `Intl` with the product's locale; no message is built by joining fragments.
- **TEXT-15** `code` Long tokens (URLs, emails, ids, file names) wrap with `overflow-wrap: anywhere` inside a child that can shrink; prose never uses `word-break: break-all`.
- **TEXT-16** `runtime` When the product ships more than one language, labels, buttons and navigation hold strings 35 % longer without truncating or wrapping badly.
