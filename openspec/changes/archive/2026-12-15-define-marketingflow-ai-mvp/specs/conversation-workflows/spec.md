# Conversation workflows

## Purpose

Demonstrate the two entry paths for WhatsApp: a support request with visible progress and a commercial request that produces records the agency can review.

## ADDED Requirements

### Requirement: Simulate WhatsApp exchanges and support status

The prototype SHALL offer scripted WhatsApp exchanges as an agency-side simulation and retain the transcript and progress, including the acknowledgement and answer of a support request (FR-003, FR-011).

#### Scenario: An agency follows a support request

- **WHEN** the account starts and advances the support scenario
- **THEN** the request, acknowledgement, and answer are visible with the current support status, and no commercial record is created

### Requirement: Capture and reuse qualified leads

The prototype SHALL register a commercial lead automatically when the contact and need are known and reuse that agency's lead for the same fictional WhatsApp number (FR-004, BR-002).

#### Scenario: The need becomes known before the brief is complete

- **WHEN** an identified commercial contact states the need
- **THEN** the lead appears in CRM, links to its conversation, and can be found before the brief is complete

#### Scenario: The contact appears in another commercial scenario

- **WHEN** the same contact with the same normalized number qualifies in another conversation for that agency
- **THEN** both conversations reference the same lead and the CRM count stays unchanged

### Requirement: Collect a brief and draft a preliminary proposal

The prototype SHALL show the collected and missing brief fields and generate one draft awaiting review only once the need, service and goal are known (FR-005, FR-006, BR-003).

#### Scenario: Remaining brief details arrive

- **WHEN** a qualified conversation supplies the last required brief details
- **THEN** its brief becomes complete and the agency can review a preliminary proposal with scope, deliverables and commercial terms still to define

#### Scenario: A message is replayed

- **WHEN** the simulator receives a repeat of an already committed step
- **THEN** it returns the current conversation without creating duplicate exchanges, briefs or proposals
