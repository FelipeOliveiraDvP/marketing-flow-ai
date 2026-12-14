# Acceptance criteria

## Checklist template

<!-- Link each verifiable criterion to a PRD requirement and a screen or user journey. -->

| ID | Requirement or flow | Given | When | Then | Validation |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Bundled demo baseline

- Visitors without a tab session are redirected from `/dashboard` to `/login`.
- The prefilled demo login opens `/dashboard` with a welcome message. Incorrect credentials show an actionable error and can be retried.
- Refresh preserves the session in the same tab where browser storage is available; logout removes it and requires another login.
- Desktop navigation is visible, and mobile navigation opens and closes by keyboard. Unknown routes offer a way back to the entry point.

## Analytical dashboard demo

| ID | Given | When | Then |
| --- | --- | --- | --- |
| DASH-01 | A signed-in visitor opens `/dashboard` | The screen loads | The 7-day selection shows 3,842 sample conversations and the recent-conversations table. |
| DASH-02 | The dashboard is open | The visitor selects 30 or 90 days by pointer or keyboard | The period, indicators, chart grouping, and channel breakdown update together. Recent sample conversations stay visible. |
| DASH-03 | A report period is selected | The visitor exports the report | The CSV filename and contents match that period, including the indicators, chart buckets, channel shares, and recent conversations. |

## Users demo and shared API

| ID | Given | When | Then |
| --- | --- | --- | --- |
| USERS-01 | A visitor without a session | They visit `/users` | They are redirected to `/login`. |
| USERS-02 | The seeded directory | A signed-in visitor changes pages, applies search and status filters, or changes ordering | The visible records and filtered count match the API response. |
| USERS-03 | A user opens the create or edit dialog | They submit valid values | The list refreshes and shows feedback. |
| USERS-04 | A user enters an existing email address | They submit the dialog | The API returns `409` and the page displays the email error without losing input. |
| USERS-05 | A user chooses to delete a record | They cancel or confirm | Cancel preserves the record; confirmation removes it and keeps pagination within range. |
| API-01 | A caller sends an invalid body or an invalid list parameter directly | The API handles the request | It responds with `400 INVALID_INPUT` and the standard error envelope. |
| API-02 | A caller updates or deletes an unknown user | The API handles the request | It returns `404 USER_NOT_FOUND` with `errors: []`. |
| API-03 | A caller sends incorrect demo credentials | The API rejects the login | It returns `401 INVALID_CREDENTIALS` with the standard error envelope. |
