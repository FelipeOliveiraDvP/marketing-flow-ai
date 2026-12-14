## Context

The prototype has a guarded dashboard, a mock login handler, and shared app providers. The users demo extends the private shell and uses the existing theme.

## Goals / Non-Goals

- Demonstrate a complete HTTP-backed CRUD flow and surface response errors next to the relevant inputs.
- Keep authentication and persistent storage out of the directory demo.

## Decisions

- Share runtime schemas between the client and mock handlers. Use strict write and list query validation at the HTTP boundary. Use case-insensitive email uniqueness on both writes.
- Default lists to page 1, 30 results and `created_at asc`; use ID as a tie-breaker. The demo screen requests 10 results initially to fit a compact view.
- Keep fixtures and mutable state inside the mock layer. Seed active and inactive synthetic users; mutations live until the document is reloaded.
- Keep filters visible above one directory surface. Use a table on larger screens, stacked records on phones, and focused dialogs for short edits and deletion confirmation.

## Risks / Trade-offs

- In-memory data enables repeatable demos and tests. The page labels the data as fictional and explains the reset behavior.
- Deleting or editing the last matching item on a page can make it invalid. The client uses the updated total to move to the last available page.
