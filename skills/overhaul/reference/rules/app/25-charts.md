# 25. Charts and data graphics (CHART)

- **CHART-01** `visual` The chart type fits the question: change over time as a line, comparison as bars, part of a whole as bars or a pie of five slices at most.
- **CHART-02** `visual` Axes carry units and readable ticks, never rotated or truncated on mobile.
- **CHART-03** `visual` Series differ by label, shape or pattern as well as color; with few series, labels sit at the end of each line instead of in a distant legend.
- **CHART-04** `visual` Marks reach 3:1 against the background, and gridlines are quieter than the data.
- **CHART-05** `runtime` Exact values are reachable by hover, tap and keyboard, and a text summary or a table gives the same data to screen readers.
- **CHART-06** `runtime` Empty, loading and failed data have designed states, never an empty axis frame.
- **CHART-07** `code` Numbers and dates on axes and tooltips use `Intl` formatting for the product's locale, with tabular figures.
- **CHART-08** `runtime` Entrance animation is skipped under reduced motion, and the data is readable before any animation ends.
- **CHART-09** `visual` A sparkline or ring appears only where someone reads its shape to decide something; otherwise the number alone is shown.
- **CHART-10** `visual` On narrow screens the chart simplifies (fewer ticks, horizontal bars) instead of shrinking.
