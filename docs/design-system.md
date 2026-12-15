# Design system

## Default visual baseline

Use the installed Mantine release's default theme and component styles for MarketingFlow AI. No product-specific identity, tokens, or visual reference have been approved. Use the product name as text; record future approved overrides here and apply shared overrides in [`src/theme/`](../src/theme/).

## MarketingFlow AI presentation

- **Layout:** Reuse the template's private shell pattern: visible sidebar on wide screens and a dismissible menu on smaller screens. Expose the active location and agency name. Use the public form layout for sign-in and registration. The [route catalog](navigation-flow.md#route-catalog) defines the product navigation.
- **Hierarchy:** Keep summary counts and recent activity easy to scan. On conversation and automation details, give the current status and relevant action a clear position before supplementary history. Use the same status wording wherever a record appears, with text alongside any status color.
- **Responsive and keyboard behavior:** Stack summary and detail content in a readable order on narrow screens. Keep list actions visible; if a data surface needs horizontal scrolling, contain it and make the region keyboard-accessible. Return focus to the menu or dialog trigger when dismissed; focus the destination when navigating to a new page or review section.
- **Copy and feedback:** Identify simulations at entry and where the result could be mistaken for real messaging or file work. Write labels and messages in Brazilian Portuguese. Use visible loading, empty, retry, and unavailable states described in the [screen specifications](screen-specifications.md).

## Template demo reference

The bundled demo follows the [earlier analytical dashboard reference](references/README.md#analytical-dashboard). Its compact header and left navigation, neutral canvas and bordered surfaces, blue accents, KPI cards, grouped volume chart, channel distribution, and recent-conversations table document the template only. Its public layout centers a single form.

The demo shell uses `AppShell`, `NavLink`, `Breadcrumbs`, and a mobile `Drawer`. It shows the sidebar from `lg`. In the analytical demo, KPI columns increase from one to two at `xs` and to four at `xl`; charts stack below `xl` and use an 8/4 split above it. The chart has a text summary and table scrolling is contained. These demo chart and content decisions do not define the MarketingFlow AI dashboard.
