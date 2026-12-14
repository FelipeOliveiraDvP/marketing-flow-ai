# Design system

## Default visual baseline

Use the installed Mantine release's default theme and component styles wherever this document does not specify an approved product design decision. Placeholder comments and the bundled demo description do not define a product design. Record approved overrides in the relevant section below and apply shared theme overrides in [`src/theme/`](../src/theme/).

## References and visual direction

The private shell and analytical dashboard follow the [analytical dashboard HTML reference](references/README.md#analytical-dashboard): a compact header and left navigation, four KPI cards, a wider volume chart beside channel distribution, and a recent-conversations table. Use the template's neutral identity and Mantine primitives rather than importing the reference's framework, fonts, or icons.

## Tokens

Use the default Mantine theme globally. The private shell uses a neutral canvas and bordered surfaces. Use the theme's primary blue for active navigation, period selection, and chart accents. Use Mantine's built-in typography and component size scales, tabular numbers for metrics and table values, and text labels alongside status colors.

## Components and states

The private shell uses `AppShell`, `NavLink`, `Breadcrumbs`, and a mobile `Drawer`. The dashboard uses `SegmentedControl`, `Paper`, grouped `BarChart`, `Progress`, `Badge`, and `Table`. Give the chart a text summary and provide a keyboard-focusable scroll region for the table.

## Responsive behavior

Show the fixed sidebar from `lg` and a dismissible drawer below it. Use one KPI column on narrow phones, two from `xs`, and four from `xl`; show the charts in an 8/4 split from `xl` and stack them below it. Horizontal scrolling is contained within the conversations table.

## Bundled demo baseline

The public layout centers a single form and uses Mantine's default styling. The private demo adopts the scoped analytical styles above.
