# MarketingFlow AI mock API contracts

These are proposed contracts for the prototype. See the [PRD](prd.md), [route catalog](navigation-flow.md#route-catalog) and [acceptance criteria](acceptance-criteria.md). The [bundled demo contracts](#bundled-demo-contracts) describe the separate, currently runnable template.

## Shared conventions

- Use English resource names and technical values, plural nouns, and `kebab-case` URL segments. A documented action such as `/api/auth/login` may use a verb. Use `snake_case` for JSON keys and query parameters, `lower_snake_case` for enum values, and Brazilian Portuguese for user-facing messages. Preserve the language of free text.
- IDs are opaque strings. A timestamp is an ISO 8601 UTC date-time. Listed keys are required in responses; use explicit `null` where specified. A JSON write accepts only the documented keys and rejects malformed JSON, unknown fields, missing required values, and incorrect types. A no-body action accepts no data. Unless listed, an endpoint takes no query parameters; unknown, repeated, and invalid parameters return `400 INVALID_INPUT`.
- A successful single-resource operation returns its documented representation. Use `201` for creation, `200` with the current representation for reads and updates, and `204` with no body for deletion. No product endpoint here deletes data.
- Product workspace endpoints (`API-03`–`API-13`) require the active tab's `X-Demo-Session` key. A missing, cleared, or invalid key gives `401 INVALID_SESSION`. The agency is derived from the session; clients never supply an agency scope. A foreign ID and a nonexistent ID both return `404 RESOURCE_NOT_FOUND` with the same body. There is one permission set for the agency account, so there is no separate `403` scenario. The key and isolation are simulated and are not production authentication.
- `409` indicates a state conflict. For a simulated unavailable service, use `503 TEMPORARY_UNAVAILABLE`; a transport interruption may also yield no response. Unless explicitly testing response loss after commit, a failed write leaves state unchanged. These shared failure scenarios apply to every product endpoint.

### Paginated responses and errors

All list endpoints accept `page` (positive integer, default `1`), `page_size` (integer `1`–`100`, default `30`), `order_by` (allowed fields below) and `sort_direction` (`asc` or `desc`). Ordering defaults apply when omitted; ties use ID ascending. `total` counts scoped matches before slicing. Out-of-range and no-match pages return `200` with `items: []` and the effective parameters and count. The UI requests 30 items per page and resets to page 1 on changes to filters or search.

```json
{
  "items": [],
  "page": 1,
  "page_size": 30,
  "total": 0,
  "order_by": "created_at",
  "sort_direction": "asc"
}
```

All JSON errors have a localized `message`, stable `UPPER_SNAKE_CASE` `code`, and `errors`. Each field error is a single-key object whose key is the field path (for example `email` or `items[0].name`). General errors use an empty array.

```json
{
  "message": "Já existe uma conta com este e-mail.",
  "code": "EMAIL_ALREADY_EXISTS",
  "errors": [{ "email": "Use outro e-mail de demonstração ou entre na sua conta." }]
}
```

## Entities and relationships

Fields labelled as `ID` are strings. Any documented relationship stays within one agency. In this prototype, an agency has one account; commercial conversations may share a lead but each qualified conversation owns its own brief and preliminary proposal. Each approved proposal has one automation run with ordered attempts.

| Type | Fields and constraints |
| --- | --- |
| `Agency` | `id` (ID), `name` (string), `created_at` (timestamp). |
| `AgencyAccount` | `id`, `agency_id` (IDs), `name`, `email` (strings), `created_at` (timestamp). Never includes a password. |
| `DemoSession` | `session_key` (opaque string), `agency` (`Agency`), `account` (`AgencyAccount`). One active identity per tab. |
| `ConversationSummary` | `id`, `agency_id` (IDs); `channel` (`whatsapp`); `purpose` (`commercial` or `support`); `contact` (`name` and normalized fictional `phone`, both strings); `qualification_status` (`awaiting_context`, `qualified`, or `null` for support); `request_status` (`pending_response`, `answered`, or `null` for commercial); `updated_at` (timestamp). |
| `Conversation` | All summary fields plus `scenario` (`commercial`, `support`, or `commercial_rpa_failure`), `step` (integer, starts at `1`), `has_next_step` (boolean), `created_at` (timestamp), `messages` (`Message[]`), `lead_id` (ID or `null`), `brief` (`Brief` or `null`), `proposal` (`Proposal` or `null`). |
| `Message` | `id` (ID), `sender` (`contact` or `chatbot`), `body` (string), `created_at` (timestamp). Return in conversation order. |
| `CrmRecord` | `id`, `agency_id` (IDs), `kind` (`lead` or `customer`), `name` (string), `created_at` (timestamp). Lead records also include normalized `phone` (string) and `latest_conversation_id` (ID), the most recently updated conversation linked to that lead, with ties by ID ascending. Customer records omit these two keys. |
| `Brief` | `id`, `conversation_id` (IDs), `status` (`incomplete` or `complete`), `need` (nonempty string), `requested_service`, `goal`, `target_timing` (strings or `null`). Need, service and goal must be known to complete the brief; timing is optional. No brief exists before qualification. |
| `Proposal` | `id`, `conversation_id` (IDs), `title`, `scope_summary`, `commercial_notes` (strings), `deliverables` (array of nonempty strings), `status` (`pending_approval` or `approved`), `created_at` (timestamp), `approved_at` (timestamp or `null`), `approved_by` (`{ id, name }` account reference or `null`), `automation_run_id` (ID or `null`). Approval fields stay null until confirmed approval. |
| `AutomationRunSummary` | `id`, `agency_id`, `proposal_id` (IDs), `type` (`document_organization`), `status` (`queued`, `succeeded`, `failed`), `attempt_count` (integer ≥ 1), `created_at`, `updated_at` (timestamps). Status is that of the latest attempt. |
| `AutomationRun` | All run summary fields, plus `conversation_id` (ID), `attempts` (`AutomationAttempt[]`, oldest first), and `result` (`{ folder_path, document_names }` or `null`). The path is a display string; names are two strings. Only a succeeded run has a result. |
| `AutomationAttempt` | `number` (integer, starts at `1` within the run), `status` (`queued`, `succeeded`, `failed`), `queued_at` (timestamp), `finished_at` (timestamp or `null`), `failure_reason` (localized string for failure, otherwise `null`). |
| `Notification` | `id`, `agency_id` (IDs), `type` (`proposal_pending`, `automation_succeeded`, `automation_failed`), `title`, `message` (localized strings), `created_at` (timestamp), `target` (object). A proposal target has `conversation_id` and `proposal_id` (IDs); an automation target has `automation_run_id` (ID) and `attempt_number` (integer). Each describes the event at creation. |
| `DashboardSummary` | `lead_count`, `customer_count`, `pending_approval_count`, `automation_count` (nonnegative integers), and `recent_notifications` (up to five `Notification` items, newest first, ties by ID ascending). Counts and recent activity come from the same scoped snapshot. |

## Endpoint catalog

Tables show endpoint-specific input, success, and errors in addition to the shared conventions. A write example below belongs to the agency fixture unless stated otherwise.

### Agency access

| ID / method and path | Purpose and consumer | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-01 `POST /api/agency-registrations` | Create the agency and account and enter the workspace from `/register` (FR-001, BR-001). | JSON `agency_name`, `name`, `email`, `password`. | `201 DemoSession`, with an empty workspace. | `400 INVALID_INPUT` with field errors; `409 EMAIL_ALREADY_EXISTS` with an `email` error. |
| API-02 `POST /api/auth/login` | Open an existing session from `/login` (FR-002, BR-001). | JSON `email`, `password`. | `200 DemoSession`. | `400 INVALID_INPUT` with field errors; `401 INVALID_CREDENTIALS` with empty `errors`. |

Registration trims `agency_name` and `name` and requires 2–100 characters each. Trim `email`, validate email format (maximum 254 characters), normalize it to lowercase, and check account uniqueness globally within the tab. Registration requires a demo `password` of 8–64 characters that is not all whitespace; do not trim it. Login accepts a syntactically valid email and a nonblank password up to 64 characters, applying the same email normalization. Never return credentials. Registration commits the agency and the account together. If registration feedback is lost after commit, retry can report the duplicate and offer sign-in with the same fictional account. Sign-out is local: clear the active demo key and any visible cached workspace data. It requires no HTTP endpoint.

Example registration request:

```json
{
  "agency_name": "Agência Ipê",
  "name": "Aline Pires",
  "email": "aline@example.test",
  "password": "Ipe-demo-26"
}
```

Example login request and successful session (API-01 returns the same shape for its new account):

```json
{
  "email": "horizonte@example.test",
  "password": "Horizonte-demo-26"
}
```

```json
{
  "session_key": "demo_horizon_session",
  "agency": { "id": "agency_horizon", "name": "Agência Horizonte", "created_at": "2026-12-01T12:00:00Z" },
  "account": {
    "id": "acc_horizon",
    "agency_id": "agency_horizon",
    "name": "Lia Martins",
    "email": "horizonte@example.test",
    "created_at": "2026-12-01T12:00:00Z"
  }
}
```

### Dashboard, conversations, and CRM

| ID / method and path | Purpose and consumer | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-03 `GET /api/dashboard` | Read current agency totals and recent events at `/dashboard` (FR-009, FR-010, BR-006, BR-007). | No parameters. | `200 DashboardSummary`. | Shared errors only. |
| API-04 `GET /api/conversations` | Find conversations at `/conversations` (FR-003, FR-011, BR-001). | List query parameters below. | `200` paginated `ConversationSummary`. | `400 INVALID_INPUT` for invalid query. |
| API-05 `POST /api/conversations` | Open a scripted WhatsApp conversation from `/conversations` (FR-003, FR-011, BR-002). | JSON `scenario` with one supported value. | `201 Conversation` at step 1; `200` with the current conversation if that agency already started the scenario. | `400 INVALID_INPUT` for an invalid body or scenario. |
| API-06 `GET /api/conversations/{conversation_id}` | Read transcript, brief, and proposal in the conversation detail, including review links (FR-003–FR-007, FR-011, BR-002–BR-004). | `conversation_id` (ID). | `200 Conversation`. | `404 RESOURCE_NOT_FOUND`. |
| API-07 `POST /api/conversations/{conversation_id}/advance` | Add the next exchange and derived records from the conversation detail (FR-003–FR-006, FR-010, FR-011, BR-002, BR-003, BR-007). | `conversation_id` (ID); JSON `expected_step` (positive integer). | `200 Conversation` at its current step. | `400 INVALID_INPUT`; `404 RESOURCE_NOT_FOUND`; `409 SCENARIO_STEP_CONFLICT` for a future step or an advance from the final step. |
| API-08 `GET /api/crm-records` | Read one CRM view at `/crm` (FR-004, FR-009, BR-002, BR-006). | List query parameters below. | `200` paginated `CrmRecord`. | `400 INVALID_INPUT` for invalid query. |

The first conversation response contains the fixture's initial exchange and no commercial records. Advancing commits the next exchange and its derived lead, brief, proposal, and review event together when applicable. When `expected_step` is less than the current step, return the current state without replaying messages or side effects. Qualify commercial requests only; upsert the lead by `(agency_id, normalized phone)` when contact and need are known. Later exchanges in that conversation complete its brief and generate one proposal. Support steps change the transcript and request status only. Refresh affected list and dashboard data after a successful change.

Example requests for API-05 and API-07, respectively:

```json
{ "scenario": "commercial" }
```

```json
{ "expected_step": 1 }
```

Example API-06/07 response after the lead is registered but the brief is incomplete:

```json
{
  "id": "conv_horizon_commercial",
  "agency_id": "agency_horizon",
  "channel": "whatsapp",
  "scenario": "commercial",
  "purpose": "commercial",
  "contact": { "name": "Nina Costa", "phone": "+5500000000101" },
  "qualification_status": "qualified",
  "request_status": null,
  "step": 2,
  "has_next_step": true,
  "lead_id": "lead_horizon_nina",
  "brief": {
    "id": "brief_horizon_commercial",
    "conversation_id": "conv_horizon_commercial",
    "status": "incomplete",
    "need": "Divulgar uma nova linha de cosméticos.",
    "requested_service": null,
    "goal": null,
    "target_timing": null
  },
  "proposal": null,
  "messages": [
    { "id": "msg_hc_1", "sender": "contact", "body": "Olá, sou Nina Costa, da Flor de Sal.", "created_at": "2026-12-01T14:00:00Z" },
    { "id": "msg_hc_2", "sender": "chatbot", "body": "Como podemos ajudar a sua marca?", "created_at": "2026-12-01T14:00:01Z" },
    { "id": "msg_hc_3", "sender": "contact", "body": "Precisamos divulgar uma nova linha de cosméticos.", "created_at": "2026-12-01T14:03:00Z" },
    { "id": "msg_hc_4", "sender": "chatbot", "body": "Qual serviço você procura e qual resultado espera?", "created_at": "2026-12-01T14:03:01Z" }
  ],
  "created_at": "2026-12-01T14:00:00Z",
  "updated_at": "2026-12-01T14:03:01Z"
}
```

After the final exchange, `proposal` contains a `Proposal`. Example before approval:

```json
{
  "id": "prop_horizon_commercial",
  "conversation_id": "conv_horizon_commercial",
  "title": "Proposta preliminar — Flor de Sal",
  "scope_summary": "Campanha de mídia paga para divulgar a nova linha e gerar pedidos na loja virtual.",
  "commercial_notes": "Condições comerciais a definir.",
  "deliverables": ["Planejamento da campanha", "Estrutura inicial de anúncios"],
  "status": "pending_approval",
  "created_at": "2026-12-01T14:06:01Z",
  "approved_at": null,
  "approved_by": null,
  "automation_run_id": null
}
```

Example API-08 response for `GET /api/crm-records?kind=customer` in the Horizonte workspace:

```json
{
  "items": [
    { "id": "cus_horizon_studio", "agency_id": "agency_horizon", "kind": "customer", "name": "Estúdio Aroeira", "created_at": "2026-12-01T12:01:00Z" }
  ],
  "page": 1,
  "page_size": 30,
  "total": 1,
  "order_by": "name",
  "sort_direction": "asc"
}
```

### Approval, automation, and notifications

| ID / method and path | Purpose and consumer | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-09 `POST /api/proposals/{proposal_id}/approve` | Confirm internal approval from the conversation proposal section (FR-007, FR-008, BR-004). | `proposal_id` (ID); no body. | `200` object with `proposal` (`Proposal`) and `automation_run` (`AutomationRun`). | `404 RESOURCE_NOT_FOUND` for unavailable proposals. |
| API-10 `GET /api/automation-runs` | Read process history at `/automations` (FR-008, FR-011, BR-001, BR-005). | List query parameters below. | `200` paginated `AutomationRunSummary`. | `400 INVALID_INPUT` for invalid query. |
| API-11 `GET /api/automation-runs/{automation_id}` | View status, attempts, and outcome in the automation detail (FR-008, FR-011, BR-005). | `automation_id` (ID). | `200 AutomationRun`. | `404 RESOURCE_NOT_FOUND`. |
| API-12 `POST /api/automation-runs/{automation_id}/retry` | Queue another attempt from the failed run detail (FR-008, FR-011, BR-005). | `automation_id` (ID); no body. | `200 AutomationRun`, with a new queued attempt. | `404 RESOURCE_NOT_FOUND`; `409 RETRY_NOT_ALLOWED` if latest attempt is not failed. |
| API-13 `GET /api/notifications` | Read review and outcome events at `/notifications` (FR-007, FR-010, BR-007). | List query parameters below. | `200` paginated `Notification`. | `400 INVALID_INPUT` for invalid query. |

Approval records the actor and time and enqueues the run atomically. Repeated approval returns the current approved proposal and its existing run. A retry applies only to a failed latest attempt; concurrent repeats after a retry has been accepted see a conflict and refresh the same run. A run failure has no output and leaves the proposal approved. A successful folder path is unique to the proposal and stable across retries. There is one review event per proposal and one outcome event per settled attempt; neither is added again on replay.

Example API-11 response after the recovery fixture's second attempt succeeds:

```json
{
  "id": "run_horizon_recovery",
  "agency_id": "agency_horizon",
  "proposal_id": "prop_horizon_recovery",
  "conversation_id": "conv_horizon_recovery",
  "type": "document_organization",
  "status": "succeeded",
  "attempt_count": 2,
  "attempts": [
    {
      "number": 1,
      "status": "failed",
      "queued_at": "2026-12-01T14:15:00Z",
      "finished_at": "2026-12-01T14:15:03Z",
      "failure_reason": "O destino simulado da pasta estava indisponível."
    },
    {
      "number": 2,
      "status": "succeeded",
      "queued_at": "2026-12-01T14:17:00Z",
      "finished_at": "2026-12-01T14:17:03Z",
      "failure_reason": null
    }
  ],
  "result": {
    "folder_path": "Agência Horizonte/Flor de Sal/Documentos comerciais/prop_horizon_recovery",
    "document_names": ["briefing.txt", "proposta-preliminar.txt"]
  },
  "created_at": "2026-12-01T14:15:00Z",
  "updated_at": "2026-12-01T14:17:03Z"
}
```

Example `Notification` in API-13 and in `recent_notifications` from API-03:

```json
{
  "id": "notice_horizon_recovery_2",
  "agency_id": "agency_horizon",
  "type": "automation_succeeded",
  "title": "Organização de documentos concluída",
  "message": "A pasta e os documentos foram organizados na simulação.",
  "created_at": "2026-12-01T14:17:03Z",
  "target": { "automation_run_id": "run_horizon_recovery", "attempt_number": 2 }
}
```

### List parameters

| Endpoint | Extra filters | Accepted `order_by` | Default order |
| --- | --- | --- | --- |
| API-04 | `search` matches contact name; `purpose` is `commercial` or `support`, default both. | `updated_at`, `created_at` | `updated_at desc` |
| API-08 | `search` matches record name; `kind` is `lead` or `customer`, default `lead`. | `name` (Brazilian Portuguese collation), `created_at` | `name asc` |
| API-10 | `status` is `queued`, `succeeded`, or `failed`, default all. | `updated_at`, `created_at` | `updated_at desc` |
| API-13 | No extra filters. | `created_at` | `created_at desc` |

Trim `search` and accept up to 100 characters; a blank value means no filter. Match name substrings without regard to case or accents. Combine supplied filters. Example: `GET /api/conversations?purpose=commercial&search=nina&page=1&page_size=30`.

## Fictional fixtures

The seed has one customer per sample agency and no conversations, leads, proposals, notifications, or runs. A new agency starts with no records. Customer rows are read-only and are not inferred from later conversations or approvals.

| Agency | Responsible account | Fictional sign-in | Customer |
| --- | --- | --- | --- |
| `agency_horizon` · Agência Horizonte | `acc_horizon` · Lia Martins | `horizonte@example.test` / `Horizonte-demo-26` | `cus_horizon_studio` · Estúdio Aroeira |
| `agency_tide` · Agência Maré | `acc_tide` · Caio Luz | `mare@example.test` / `Mare-demo-26` | `cus_tide_market` · Empório do Cais |

| Scenario | Progression and result |
| --- | --- |
| SIM-01 · `commercial` | Step 1: Nina Costa, fictional number `+5500000000101`, introduces herself; no need is known. Step 2: the commercial need is understood, the lead and partial brief appear. Step 3: collect `Campanha de mídia paga` and `Gerar pedidos na loja virtual.`, leaving `target_timing` null. The draft summarizes the scope, includes `Planejamento da campanha` and `Estrutura inicial de anúncios`, and leaves commercial terms to define. First RPA attempt succeeds after approval. |
| SIM-02 · `support` | Step 1: Rui Prado asks about the material's status and receives an acknowledgement (`pending_response`). Step 2: the chatbot replies that the preview is in review by the creative team (`answered`). No commercial records or run. |
| SIM-03 · `commercial_rpa_failure` | Same contact and steps as SIM-01 in a different conversation, reusing the agency's lead if already captured. After approval, the first attempt fails with the fictional unavailable folder destination; the second succeeds on retry. |
| SIM-04 · Empty and isolated workspaces | Register an agency to see empty lists and zero metrics. Use both seed accounts to verify scoped counts, list results, and protected record links within one tab. |
| SIM-05 · Request errors | Use a test-only request override to return `503 TEMPORARY_UNAVAILABLE` once before a read or write, or lose a response after a committed action. Restore normal responses to verify retry and deduplication. No user-facing fault switch is required. |

## Simulation and persistence

- The dataset and active session belong to one browser tab. They survive refresh; signing out invalidates the demo session key and retains that tab's workspace data. A fresh, independent tab starts from seed with no session. Use fictional credentials only; keep any demo credential verifier internal to the tab and keep passwords out of saved session responses and workspace records.
- Use stable IDs and ordered fixture timestamps. There is one conversation per scenario per agency in a demo session dataset. Selecting the same scenario again resumes it; run a fresh tab for a clean replay. Different commercial scenarios can attach to the same agency lead.
- Approval or retry starts an attempt in `queued` for three demo seconds. Settle due attempts before handling the next request for that workspace, including after reload. While showing a queued attempt, the automation detail refreshes until it receives a result. Completing a due attempt commits the result and notification together. No attempt starts or restarts just because a page was reopened.
- A folder path and document names are display data. Qualifying, drafting, sending scripted replies, organizing files, and recording notifications require no calls to external services. The same fixture state supports the dashboard, lists, and deep links.

## Bundled demo contracts

This reference describes the existing template, not product workspace operations. For the API standards and directory demo, see the [existing OpenSpec specification](../openspec/specs/prototype-api/spec.md).

### Users demo

`User` contains `id`, `name`, `email`, `status` (`active` or `inactive`) and `created_at`. The demo starts with 36 deterministic synthetic users. Mutations live in memory until reload. These users are independent of login; the directory API has no authorization layer in the template.

| Method and path | Request | Success | Expected errors |
| --- | --- | --- | --- |
| `GET /api/users` | `search`, `status`, and shared list parameters | `200` paginated `User` records | `400 INVALID_INPUT` |
| `POST /api/users` | JSON with `name`, `email`, and `status` | `201` created `User` | `400 INVALID_INPUT`, `409 EMAIL_ALREADY_EXISTS` |
| `PATCH /api/users/{id}` | JSON with at least one of `name`, `email`, or `status` | `200` updated `User` | `400 INVALID_INPUT`, `404 USER_NOT_FOUND`, `409 EMAIL_ALREADY_EXISTS` |
| `DELETE /api/users/{id}` | No request body | `204` no body | `404 USER_NOT_FOUND` |

Create requires all writable fields; updates preserve omitted values and can retain the record's own email. Trim `name` (2–100 characters) and `email` (valid, up to 254 characters), store lowercase email, and enforce case-insensitive uniqueness. Invalid writes leave the directory unchanged. Search trims up to 100 characters and matches name or email substrings ignoring case and accents. Combine it with `active` or `inactive` status. `order_by` accepts `created_at` or `name` (Portuguese collation), defaults to `created_at asc`, and breaks ties by ID ascending. The demo UI uses a default page size of 10; the API defaults to 30.

### Sign-in demo

The bundled `POST /api/auth/login` accepts `email` and `password`, and returns `200` with `{ user: { id, name, email } }` for the template account. It returns `400 INVALID_INPUT` for invalid input or `401 INVALID_CREDENTIALS` for incorrect credentials. The template's tab session stores the returned user without credentials or an auth token; sign-out removes it locally.
