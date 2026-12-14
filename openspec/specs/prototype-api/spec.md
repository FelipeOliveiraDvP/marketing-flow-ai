# prototype-api Specification

## Purpose

TBD: Update Purpose after archive.

## Requirements

### Requirement: Standard JSON API contracts

Mock endpoints SHALL use English paths, `snake_case` keys and query parameters, typed lower-case enum values, and an error envelope with a Portuguese message, stable `UPPER_SNAKE_CASE` code, and field error list.

#### Scenario: An existing login request fails

- **WHEN** a caller sends invalid login data or incorrect credentials
- **THEN** the API preserves the corresponding `400` or `401` status and returns `message`, `code`, and `errors`

### Requirement: Users collection is filterable and paginated

The users collection SHALL accept `search` and `status` filters and validated pagination and ordering query parameters.

#### Scenario: A caller requests a valid filtered page

- **WHEN** a caller requests a page of filtered users
- **THEN** the API returns `items`, `page`, `page_size`, `total`, `order_by`, and `sort_direction`, with the filtered total calculated before pagination

#### Scenario: A caller sends invalid list parameters

- **WHEN** a caller sends unknown, repeated, or invalid list parameters
- **THEN** the API returns `400 INVALID_INPUT` in the standard envelope

### Requirement: Users mutations enforce validation through HTTP

The users API SHALL validate create and partial update bodies, prevent duplicate email addresses case-insensitively, and support permanent deletion within the mock directory.

#### Scenario: A caller sends an invalid write

- **WHEN** a caller sends an invalid user body or an already registered email address
- **THEN** the API returns `400 INVALID_INPUT` or `409 EMAIL_ALREADY_EXISTS` respectively, including field errors where applicable, and leaves the directory unchanged

#### Scenario: A caller updates or deletes an unknown user

- **WHEN** the user identifier does not exist
- **THEN** the API returns `404 USER_NOT_FOUND` in the standard envelope

### Requirement: Private users demo exercises the API

The private area SHALL expose a users page with list, search, status filter, sort, pagination, create, edit, and confirmed delete actions.

#### Scenario: A signed-in visitor manages a user

- **WHEN** the visitor creates, edits, or confirms deletion of a record
- **THEN** the page refreshes its list from the API after success and shows field or general feedback on failure

#### Scenario: A visitor opens the page without a tab session

- **WHEN** an unauthenticated visitor opens `/users`
- **THEN** the prototype redirects to `/login`
