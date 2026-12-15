# Design system

## Default visual baseline

Use the installed Mantine release's default theme and component styles for MarketingFlow AI. No product-specific identity, tokens, or visual reference has been approved (PD-07 in the [PRD](prd.md#20-decisões-pendentes)). Use the product name as text. Record approved overrides here, and apply shared ones in [`src/theme/`](../src/theme/).

## MarketingFlow AI presentation

These presentation decisions support the [screen specifications](screen-specifications.md). They are not branding.

- **Layouts.** Three shells: the public layout (a centered form) for sign-in, registration, and invitations; a full-width onboarding layout with a stepper and no sidebar; and the private `AppShell` (header and sidebar, with a drawer on narrow screens) for the agency and platform areas. Both private shells show the current area's name and a `Demonstração` badge.
- **Hierarchy.** Each page has one heading. On detail pages (conversation, lead, proposal, run, request), put the status and the primary action at the top, then the main content, then the history. On the dashboard, put KPIs first, charts second, and pending items and activity last. Avoid nesting cards inside cards; use dividers and section headings in side panels.
- **Statuses.** Use one badge component per status family, always with text. Use semantic color consistently across the product: neutral for draft or pending states, blue for in-progress, green for success, yellow for attention (waiting for a human, expiring, overdue soon), and red for failure, overdue, or lost. Color supplements the text and is never the only cue.
- **Data views.** Use tables for dense lists on wide screens and stacked cards on narrow screens. Contain any horizontal scrolling in a keyboard-focusable region. Use the CRM board only on wide screens by default; every drag action has a menu alternative.
- **Charts.** Use Mantine Charts with the default palette. Every chart has a visible title, a one-sentence text summary, and an accessible table alternative. Don't add decorative gradients.
- **Conversation surfaces.** The agency transcript and the simulator thread use message bubbles that differ in alignment and label, not only in color. Identify the sender in text. The simulator's phone-style frame is a light visual cue. It must stay readable at 360 px and must not imitate WhatsApp's trademarked look.
- **Simulation cues.** Mark the simulator, integrations, and automation outputs with a `Simulação` label wherever a result could be mistaken for real messaging, AI output, or file work.
- **Responsive and keyboard behavior.** Stack columns on narrow screens in reading order: status and actions, content, then side panels. Keep primary actions reachable without horizontal scrolling. Return focus to the trigger when a dialog, drawer, or menu closes. Focus the page heading after navigation, and the target section heading for `#brief` and `#proposal` links.
- **Copy.** All interface text is in Brazilian Portuguese, with the formats defined in NFR-005. Feedback messages say what happened and what to do next.

## Template demo reference

The bundled demo follows the [earlier analytical dashboard reference](references/README.md#analytical-dashboard). Its compact header and left navigation, neutral canvas and bordered surfaces, blue accents, KPI cards, grouped volume chart, channel distribution, and recent-conversations table document the template only. Its public layout centers a single form.

The demo shell uses `AppShell`, `NavLink`, `Breadcrumbs`, and a mobile `Drawer`, and shows the sidebar from `lg`. In the analytical demo, KPI columns increase from one to two at `xs` and to four at `xl`; charts stack below `xl` and use an 8/4 split above it. The chart has a text summary, and table scrolling is contained. These demo decisions may be reused as structural patterns, but they do not define MarketingFlow AI content.
