# Operations monitoring

## Purpose

Help the agency inspect the records and events behind its current workload, including review requests and the outcomes of document automation.

## ADDED Requirements

### Requirement: Show scoped operational totals

The dashboard SHALL show the active agency's leads, customers, pending proposals, and automation run counts, recent activity, and links to the CRM and automation history (FR-009, BR-006).

#### Scenario: An agency follows a dashboard count

- **WHEN** the account opens a lead, customer, or automation list from the dashboard
- **THEN** it sees the corresponding agency dataset

#### Scenario: The dashboard is revisited after a retry

- **WHEN** the account retries a failed run and returns to the dashboard
- **THEN** the automation run count does not increase

### Requirement: Notify the agency of review and automation outcomes

The workspace SHALL record one in-app event per draft awaiting review and per settled automation attempt, linking each to the source record (FR-010, BR-007).

#### Scenario: A notification is opened from recent activity or the event list

- **WHEN** the account opens a review or automation event
- **THEN** it reaches the current proposal or the linked run and its attempt history

### Requirement: Reopen history and recover from unavailable data

The workspace SHALL offer agency-scoped conversation and automation histories with understandable empty, loading, read failure, and unavailable record states (FR-011, NFR-002).

#### Scenario: A list fails to load and is retried

- **WHEN** a scoped history request fails and the account retries it successfully
- **THEN** the view shows a retriable error while unavailable and restores the correct history after retry

### Requirement: Present the demo in Brazilian Portuguese

Prototype interface text and feedback SHALL use Brazilian Portuguese and identify messaging and document actions as simulations (NFR-001, NFR-003).

#### Scenario: A fictional request reaches automation completion

- **WHEN** an agency account runs the commercial simulation to completion
- **THEN** the localized interface shows the fictional messages, approval and folder outcome using only prototype data

### Requirement: Keep workspace actions accessible

The prototype SHALL support keyboard navigation and approval, show textual status and errors, and keep the priority journeys usable at narrow viewport widths (NFR-002).

#### Scenario: An account reviews a proposal by keyboard on a narrow screen

- **WHEN** the account uses the menu to reach a conversation and opens and cancels approval by keyboard
- **THEN** the confirmation is usable and dismissal returns focus to the initiating control
