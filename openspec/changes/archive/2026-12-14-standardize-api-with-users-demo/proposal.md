## Why

Prototype features need a working reference for HTTP naming, pagination, sorting, and errors. The bundled login currently returns only a code on failure.

## What Changes

- Define shared pagination and error conventions and apply the error envelope to login.
- Add a private users example that lists, filters, sorts, creates, edits, and deletes synthetic records through mock HTTP endpoints with server-side validation.
- Update the PRD, navigation, screen specifications, mock contracts, and acceptance criteria.

## Capabilities

### New Capabilities

- `prototype-api`: Shared mock HTTP contract and the users example that demonstrates it.

## Impact

The demo has its own in-memory directory, reset on reload. It has no connection to the demo sign-in account. Existing login success, tab-session behavior, and dashboard remain available.
