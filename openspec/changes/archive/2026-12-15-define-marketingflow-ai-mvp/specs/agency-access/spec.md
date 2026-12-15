# Agency access

## Purpose

Let one responsible agency account enter and operate its own fictional workspace through a repeatable, tab-scoped demo experience.

## ADDED Requirements

### Requirement: Register an agency workspace

The prototype SHALL create an empty agency workspace and its responsible account from a valid fictional registration and open its session (FR-001, BR-001).

#### Scenario: An agency signs up

- **WHEN** a visitor submits valid registration details with an available email
- **THEN** the dashboard opens in the new agency's session with empty operational data

#### Scenario: Registration input is invalid or duplicated

- **WHEN** a visitor omits a required field, enters an invalid value, or reuses an existing normalized email
- **THEN** validation identifies the affected fields, keeps the entered values, and does not create another account

### Requirement: Sign in and scope access to the agency

The prototype SHALL permit a valid agency account to sign in, retain its session on same-tab reload, and restrict workspace reads and actions to that agency (FR-002, BR-001, NFR-001).

#### Scenario: Protected route and sign-out

- **WHEN** a visitor follows a protected link without a session, signs in, and then signs out
- **THEN** the link first requires sign-in, a successful login opens the dashboard, and sign-out prevents reusing the old demo session

#### Scenario: Another agency's record is requested

- **WHEN** an authenticated account attempts to read or change a record belonging to another agency
- **THEN** the record is unavailable with the same mock response as a nonexistent record
