# Screen specifications

Repeat the outline below for each screen.

## Screen name and route

<!-- Include purpose, layout, content, and reference link. -->

### Data and actions

<!-- List required fields, validation, actions, transitions, and related mock contracts. -->

### States and layout

<!-- Cover loading, empty, success, failure, responsive behavior, and keyboard interaction as applicable. -->

## Analytical dashboard demo (`/dashboard`)

Show four indicators (total conversations, autonomous AI resolution, average first-response time, and satisfaction), a grouped volume chart, channel shares, and the most recent sample conversations. Label the data as demonstrative.

- Start at 7 days and allow switching to 30 or 90 days by pointer or keyboard. Refresh the indicators, volume chart, and channel shares together. Show daily buckets for 7 days, weekly buckets for 30 days, and 15-day buckets for 90 days. The recent sample conversations belong to all three periods.
- Export a UTF-8 CSV for the selected period, including the displayed indicators, volume buckets, channel breakdown, and recent conversations. Exporting does not navigate away or change the selection.
- Use deterministic local sample data. The screen does not wait on a network request or represent live metrics. See the [design system](design-system.md) for responsive behavior.

## Users demo (`/users`)

The private users page demonstrates the [users mock contracts](mock-contracts.md#users-demo) and identifies the records as synthetic. The primary action opens the create dialog. The list exposes name, email, status, creation date, and per-record edit and delete controls.

### Data and actions

- Search by name or email, filter by status, and order by name or by creation date. Applying or clearing filters returns to page 1. Page size starts at 10 and can be changed to 30, 50, or 100. The count shows the visible range and filtered total.
- Create and edit share a dialog with required name, email, and status fields. Client validation helps with corrections; API field errors appear next to inputs and keep the entered values.
- Confirm deletion in a dialog that names the user. Mutation success refreshes the list and shows feedback. If the current page is no longer available, move to the last available page.

### States and layout

- Display a loading state, a retry action on list failure, and distinct empty states for no matches and an empty directory.
- Use a table on larger screens and stacked records on smaller screens. Expose keyboard-accessible filters, pagination, and labelled edit and delete controls. Focus the initial form field or the cancel button in the deletion dialog.
