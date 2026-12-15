# Approval and automation

## Purpose

Give a human the internal approval decision and expose the outcome of the subsequent simulated document organization, including recovery from a failure.

## ADDED Requirements

### Requirement: Internal approval authorizes one document run

The prototype SHALL require confirmed approval from the agency account before starting its proposal's folder automation and SHALL keep the proposal within the workspace (FR-007, BR-004).

#### Scenario: An agency account confirms review

- **WHEN** the account confirms approval of its pending draft
- **THEN** the proposal records approval, a single simulated run is queued, and no proposal is sent externally

#### Scenario: Confirmation is cancelled or repeated

- **WHEN** the account cancels approval or repeats a previously committed approval
- **THEN** cancellation leaves the proposal pending with no run, and repetition returns the existing approved state and run

### Requirement: Track and retry a simulated folder run

The prototype SHALL show the status and attempts of a run, including its simulated folder and two document names on success, and permit a new attempt on the same run after failure (FR-008, FR-011, BR-005).

#### Scenario: Automation succeeds

- **WHEN** a queued attempt succeeds
- **THEN** the run history shows a completed attempt and the fictional folder and documents

#### Scenario: Automation fails and is retried

- **WHEN** the recovery scenario's first attempt fails and the account retries it
- **THEN** the previous failure stays visible, the approval remains in effect, and a second attempt settles in the same run without duplicating output
