# MarketingFlow AI mock API contracts

These are the simulated contracts for the prototype. Each contract supports a requirement in the [PRD](prd.md), a page in the [route catalog](navigation-flow.md#page-and-route-catalog), and checks in the [acceptance criteria](acceptance-criteria.md). Nothing here calls an external service: messaging, AI, RPA, storage, and notifications are simulated locally (NFR-001). The [bundled demo contracts](#bundled-demo-contracts) at the end describe the template that currently runs.

## Shared conventions

- **Naming.** Resource names, paths, and technical values are in English. Paths use plural nouns and `kebab-case` segments; an action may be a verb segment (`/approve`). JSON keys and query parameters use `snake_case`, enum values use `lower_snake_case`, and user-facing messages are in Brazilian Portuguese. Free text keeps the language it was written in.
- **Types.** IDs are opaque strings. Timestamps are ISO 8601 UTC date-times. Calendar dates (`due_date`, `valid_until`, `expires_at`) are `YYYY-MM-DD` in America/Sao_Paulo. Money is an integer number of cents in fields ending in `_cents` (BRL). Every key listed for a response is always present; nullable keys use `null`.
- **Writes.** A JSON write accepts only the documented keys. Malformed JSON, unknown keys, missing required values, wrong types, and violated constraints return `400 INVALID_INPUT` with field errors. A no-body action accepts an empty body or `{}`. Unless listed, an endpoint has no query parameters; unknown, repeated, or invalid parameters return `400 INVALID_INPUT`.
- **Status codes.** `201` for creation; `200` with the current representation for reads, updates, and actions; no endpoint deletes data. A failed write leaves state unchanged. A write that would not change state (repeating an approval, marking a read notification as read) returns `200` with the current representation and no side effects.
- **Session and scope.** Every endpoint except API-001, API-002, API-005, API-006, API-007, and API-084 requires the `X-Demo-Session` header. A missing, expired, or invalidated key returns `401 INVALID_SESSION`. Agency scope comes from the session; clients never send an agency ID. A foreign ID and an unknown ID both return the same `404 RESOURCE_NOT_FOUND`. An action not allowed for the role returns `403 FORBIDDEN`. If the agency was suspended after sign-in, any request returns `403 AGENCY_SUSPENDED`; if the user was deactivated, `403 ACCOUNT_DEACTIVATED`. Platform endpoints (`/api/platform/*`) require the `platform_admin` role. Agency endpoints refuse that role with `403 FORBIDDEN`. Session keys and scope are simulated, not production authentication.
- **Permissions.** Endpoints marked **Admin** require the `admin` role, following the matrix in BR-002. All other agency endpoints accept `admin` and `member`.
- **Conflicts.** `409` means the request conflicts with the current state. The `code` names the conflict, and the client refreshes the resource before offering another decision.
- **Unavailability.** Any endpoint can return `503 TEMPORARY_UNAVAILABLE` under the test-only fault override (SIM-11). A transport interruption can also end a request with no response.

### Pagination

List endpoints accept `page` (positive integer, default `1`), `page_size` (`1`–`100`, default `30`), `order_by` (allowed values listed per endpoint), and `sort_direction` (`asc` or `desc`). Ties are broken by ID ascending. `total` counts the scoped, filtered matches before slicing. A page beyond the results returns `200` with `items: []`. The UI requests 30 items and returns to page 1 when a filter or search changes. `search` is trimmed, accepts up to 100 characters, ignores case and accents, and matches substrings; a blank value means no filter.

```json
{
  "items": [],
  "page": 1,
  "page_size": 30,
  "total": 0,
  "order_by": "created_at",
  "sort_direction": "desc"
}
```

### Errors

Every error has a localized `message`, a stable `UPPER_SNAKE_CASE` `code`, and `errors`, a list of single-key objects that map a field path to its message. General errors have an empty list.

```json
{
  "message": "Revise os campos destacados.",
  "code": "INVALID_INPUT",
  "errors": [{ "email": "Informe um e-mail válido." }, { "items[0].unit_price_cents": "Informe um valor maior que zero." }]
}
```

| Status · code | Meaning |
| --- | --- |
| `400 INVALID_INPUT` | Invalid body, path, or query. |
| `401 INVALID_SESSION` | No valid session. |
| `401 INVALID_CREDENTIALS` | Wrong e-mail or password. |
| `403 FORBIDDEN` | The role is not allowed to perform the action. |
| `403 ACCOUNT_DEACTIVATED` | The user is deactivated. |
| `403 AGENCY_SUSPENDED` | The agency is suspended. |
| `404 RESOURCE_NOT_FOUND` | Unknown or out-of-scope record. |
| `404 INVITATION_NOT_FOUND` | Unknown invitation token. |
| `409 EMAIL_ALREADY_EXISTS` | The e-mail already belongs to an account. |
| `409 INVITATION_ALREADY_PENDING` | A pending invitation exists for the e-mail. |
| `409 INVITATION_UNAVAILABLE` | The invitation is expired, cancelled, or already used. |
| `409 PLAN_USER_LIMIT_REACHED` | Inviting would exceed the plan's user limit. |
| `409 LAST_ADMIN` | The change would leave no active administrator. |
| `409 SELF_CHANGE_NOT_ALLOWED` | The user tried to deactivate themselves or change their own role. |
| `409 ONBOARDING_INCOMPLETE` | Required onboarding items are missing. |
| `409 WHATSAPP_DISCONNECTED` | The simulator or a send requires a connected WhatsApp. |
| `409 AGENCY_UNAVAILABLE` | The simulator was used for a suspended agency. |
| `409 CONVERSATION_NOT_ASSIGNED` | The user is not the conversation's current assignee. |
| `409 CONVERSATION_ALREADY_ASSIGNED` | Another user holds the conversation and `force` was not set. |
| `409 SCENARIO_UNAVAILABLE` | The scenario cannot start or continue in this workspace. |
| `409 SCENARIO_STEP_CONFLICT` | `expected_step` is ahead of the current step, or the scenario is complete. |
| `409 PHONE_HAS_OPEN_LEAD` | A manual lead uses a phone that already has an open lead. |
| `409 INVALID_STAGE_TRANSITION` | The stage move is not allowed by BR-017. |
| `409 BRIEF_INCOMPLETE` | Proposal generation requires a complete brief. |
| `409 OPEN_PROPOSAL_EXISTS` | The lead already has an open proposal. |
| `409 VERSION_CONFLICT` | The decision refers to a version that is no longer current. |
| `409 INVALID_STATUS_TRANSITION` | The record's current status does not allow the action. |
| `409 RETRY_NOT_ALLOWED` | The latest attempt of the run has not failed. |
| `409 SERVICE_IN_USE` | Archiving would leave no active service. |
| `503 TEMPORARY_UNAVAILABLE` | Simulated temporary failure. |

## Enumerations and labels

The UI shows these labels for the technical values. Always show a status as text, alongside any color (NFR-003).

| Field | Values → label |
| --- | --- |
| `Agency.status` | `onboarding` Em configuração · `active` Ativa · `suspended` Suspensa |
| `User.role` | `admin` Administrador · `member` Membro · `platform_admin` Administrador da plataforma |
| `User.status` | `active` Ativo · `deactivated` Desativado |
| `Invitation.status` | `pending` Pendente · `accepted` Aceito · `cancelled` Cancelado · `expired` Expirado |
| `Service.billing_type` | `monthly` Mensal · `one_time` Valor único |
| `Service.status` | `active` Ativo · `archived` Arquivado |
| `AssistantSettings.tone` | `formal` Formal · `friendly` Cordial · `casual` Descontraído |
| Budget range | `up_to_2k` Até R$ 2.000 · `from_2k_to_5k` R$ 2.000 a R$ 5.000 · `from_5k_to_10k` R$ 5.000 a R$ 10.000 · `above_10k` Acima de R$ 10.000 (ordered low to high) |
| `Conversation.mode` | `agent` Com o agente · `waiting_human` Aguardando humano · `human` Com {assignee name} |
| `Conversation.last_topic` | `commercial` Comercial · `support` Atendimento |
| `Message.sender_type` | `contact` Contato · `assistant` Assistente · `team` Equipe · `system` Sistema |
| `Lead.stage` | `new` Novo · `qualified` Qualificado · `proposal` Proposta · `negotiation` Negociação · `won` Ganho · `lost` Perdido |
| `Lead.qualification` | `pending` Pendente · `qualified` Qualificado · `not_qualified` Não qualificado |
| `Lead.source` | `whatsapp` WhatsApp · `manual` Manual |
| Lost reason | `client_declined` Recusado pelo cliente · `competitor` Escolheu outro fornecedor · `no_budget` Sem orçamento · `no_response` Sem resposta · `not_qualified` Não qualificado · `other` Outro |
| `Brief.status` | `in_progress` Em coleta · `complete` Completo |
| `Proposal.status` | `pending_review` Aguardando revisão · `adjusting` Em ajuste · `approved` Aprovada · `rejected` Rejeitada · `sent` Enviada · `accepted` Aceita · `declined` Recusada · `expired` Expirada |
| Rejection reason | `out_of_scope` Fora do perfil da agência · `pricing` Valores precisam de revisão · `insufficient_brief` Briefing insuficiente · `other` Outro |
| `SupportRequest.status` | `open` Aberta · `in_progress` Em andamento · `resolved` Resolvida (`Resolvida pelo agente` when `resolved_by_agent`) |
| `SupportRequest.category` | `question` Dúvida · `change` Alteração · `issue` Problema · `billing` Financeiro |
| `AutomationRun.status` and attempt status | `queued` Na fila · `running` Em execução · `succeeded` Concluída · `failed` Falhou |
| Step status | `pending` Pendente · `succeeded` Concluída · `failed` Falhou · `skipped` Não executada |
| `Project.status` | `active` Em andamento · `completed` Concluído |
| `Task.status` | `todo` A fazer · `in_progress` Em andamento · `done` Concluída; plus the derived `Atrasada` marker |
| `Document.category` | `commercial` Comercial · `contracts` Contratos · `financial` Financeiro · `other` Outros |
| `FinancialEntry.type` | `receivable` A receber · `payable` A pagar |
| `FinancialEntry.status` | `pending` A vencer (or `Vencido` when overdue) · `paid` Pago |

## Entities

References written as `{ id, name }` are compact actor or record references. All relationships stay within one agency.

| Entity | Fields and constraints |
| --- | --- |
| `Plan` | `key` (`trial`, `essential`, `professional`, `agency_plus`), `name`, `user_limit`, `conversation_limit_30d` (integers), `trial_days` (integer or `null`). |
| `Agency` | `id`, `name`, `website` (string or `null`), `contact_email`, `plan_key`, `status`, `suspension_reason` (string or `null`), `trial_ends_at` (date or `null`), `onboarding` (`{ current_step: 1–5, completed_steps: int[], skipped_steps: int[], completed_at }`), `created_at`. |
| `User` | `id`, `agency_id` (`null` for the platform), `name`, `email`, `role`, `status`, `created_at`, `last_sign_in_at`. Never includes a password. |
| `DemoSession` | `session_key`, `user` (`User`), `agency` (`Agency` or `null`), `home_path` (`/platform`, `/onboarding`, or `/dashboard`). |
| `Invitation` | `id`, `email`, `role` (`admin` or `member`), `status`, `invite_path` (`/invitations/{token}`, only in admin responses), `invited_by` `{ id, name }`, `expires_at`, `created_at`. The public view (API-005) has `agency_name`, `email`, `role`, `status`, and `expires_at`. |
| `Service` | `id`, `name` (2–80), `description` (up to 500), `billing_type`, `reference_price_cents` (> 0), `deliverables` (1–10 strings), `keywords` (0–10 strings, each 2–40), `task_template` (0–15 `{ title, due_in_days: 0–365 }`), `status`, `created_at`. |
| `AgentSettings` | `assistant` `{ assistant_name (2–30), tone, greeting_message (up to 200) }` and `agents` with: `commercial` `{ is_active, brief_fields: [{ key, label, enabled, required, position }], custom_questions: [{ id, question (5–200), required }] (max 5), minimum_budget_range (budget key or null), proposal_validity_days (1–90), payment_terms (up to 300), proposal_intro (up to 500) }`; `support` `{ is_active, faq_entries: [{ id, title, keywords (1–10), answer (up to 500) }] (max 30), response_time_text (up to 60) }`; `projects` `{ is_active, notify_overdue_tasks }`; `administrative` `{ is_active, due_reminder_days (0–30) }`. Standard brief keys: `company`, `need`, `service`, `goal`, `audience`, `budget_range`, `timing`, `links`. `need` and `service` are always enabled and required. |
| `Integrations` | `whatsapp` `{ status (connected, disconnected), phone_number (E.164 or null), connected_at }`; `storage` `{ provider_label ("Drive simulado"), root_folder (2–120), status (connected, disconnected), simulate_unavailable (boolean) }`. |
| `PlanUsage` | `plan` (`Plan`), `users_active`, `invitations_pending`, `conversations_30d` (integers), `over_user_limit`, `over_conversation_limit` (booleans), `trial_ends_at`. |
| `ConversationSummary` | `id`, `contact` `{ name, phone }`, `lead_id`, `customer_id` (IDs or `null`), `mode`, `assigned_to` (`{ id, name }` or `null`), `last_topic` (or `null`), `last_message_preview` (up to 120 characters), `last_message_at`, `created_at`, `updated_at`. |
| `Conversation` | Summary fields plus `messages` (`Message[]`, oldest first), `pending_question` (`{ key, label }` or `null`), `brief` (`Brief` or `null`), `open_proposal` (`{ id, status, current_version }` or `null`), `support_requests` (`{ id, protocol, status }[]`). |
| `Message` | `id`, `sender_type`, `author` (`{ id, name }` for `team`, otherwise `null`), `body` (1–1000), `attachments` (`[{ name, kind: "proposal_document", proposal_id, version }]`), `created_at`. |
| `Lead` | `id`, `name` (contact), `company` (string or `null`), `phone` (E.164), `email` (or `null`), `source`, `stage`, `qualification`, `qualified_manually_by` (`{ id, name }` or `null`), `owner` (`{ id, name }` or `null`), `customer_id` (linked or converted customer, or `null`), `conversation_id` (or `null`), `lost_reason` (`{ code, note }` or `null`), `notes` (up to 1000, or `null`), `open_proposal_id` (or `null`), `stage_changed_at`, `created_at`, `updated_at`. |
| `LeadDetail` | `Lead` plus `brief` (`Brief` or `null`), `proposals` (`ProposalSummary[]`), `documents` (`Document[]`), `timeline` (`ActivityEvent[]`, newest first). |
| `Brief` | `id`, `lead_id`, `conversation_id` (or `null`), `status`, `answers` (`[{ key, label, required, value, value_label }]` in the configured order; `value` is text, a service ID, a budget key, or `null`; custom questions use their ID as the key), `completed_at` (or `null`), `updated_at`. |
| `ProposalSummary` | `id`, `number` (`PROP-0001`, sequential per agency), `title`, `lead` `{ id, name, company }`, `status`, `current_version`, `totals` `{ monthly_cents, one_time_cents }`, `valid_until` (or `null`), `updated_at`. |
| `Proposal` | Summary fields plus `brief_id`, `conversation_id`, `version` (the `ProposalVersion` requested, current by default), `versions` (`[{ number, created_at, created_by, change_summary }]`), `events` (`ProposalEvent[]`, oldest first), `approved_by` (`{ id, name }` or `null`), `approved_at`, `sent_at`, `decided_at` (timestamp or `null`), `rejection` (`{ reason_code, note }` or `null`), `client_response` (`{ type: accepted, declined or negotiation, note, recorded_by: { id, name } or null }` or `null`), `automation_run_id` (or `null`), `created_at`. |
| `ProposalVersion` | `number` (≥ 1), `title` (5–120), `scope_summary` (up to 1000), `items` (1–10 `{ id, service_id (or null), description (2–200), billing_type, quantity (1–99), unit_price_cents (> 0) }`), `discount_percent` (0–30), `totals` `{ monthly_cents, one_time_cents }` (after discount, rounded to the cent), `deliverables` (1–20 strings), `validity_days` (1–90), `payment_terms` (up to 300), `notes` (up to 1000), `created_by` (`{ type: agent or user, id, name }`), `change_summary` (string), `created_at`. |
| `ProposalEvent` | `id`, `type` (`generated`, `edited`, `adjustment_requested`, `adjusted`, `approved`, `rejected`, `sent`, `accepted`, `declined`, `negotiation_requested`, `expired`, `reopened`), `version`, `actor` (`{ type: user, agent, contact or system, id, name }`), `note` (or `null`), `created_at`. |
| `Customer` | `id`, `name` (company), `contact` `{ name, phone, email }`, `origin_lead_id`, `conversation_id` (or `null`), `customer_since` (date), `open_request_count`, `active_project_count`, `created_at`. `CustomerDetail` adds `proposals`, `support_requests`, `projects`, and `documents`. |
| `SupportRequest` | `id`, `protocol` (`ATD-0001`, sequential per agency), `conversation_id`, `customer_id` (or `null`), `contact` `{ name, phone }`, `subject` (up to 80), `description`, `category`, `status`, `resolved_by_agent` (boolean), `assignee` (`{ id, name }` or `null`), `resolution_note` (or `null`), `history` (`[{ status, actor, note, created_at }]`), `created_at`, `updated_at`, `resolved_at`. |
| `Automation` | `id`, `key` (`create_lead_folder`, `organize_proposal_documents`, `setup_customer_workspace`), `name`, `description`, `trigger` (`lead_created`, `proposal_approved`, `proposal_accepted`), `actions` (ordered labels), `folder_pattern` (2–120; tokens `{empresa}`, `{contato}`, `{ano}`), `is_active`, `last_run` (`{ id, status, updated_at }` or `null`), `run_counts` `{ succeeded, failed, in_progress }`, `updated_at`. |
| `AutomationRun` | `id`, `automation` `{ id, key, name }`, `origin` `{ type: lead or proposal, id, label }`, `status` (status of the latest attempt), `attempt_count`, `attempts` (`[{ number, status, queued_at, started_at, finished_at, failure_reason, steps: [{ name, status }] }]`, oldest first), `output` (`{ folder_path, files: [{ document_id, name }] }` or `null`; only when succeeded), `created_at`, `updated_at`. |
| `Document` | `id`, `name`, `category`, `folder_path`, `origin` (`automation` or `manual`), `automation_run_id`, `lead_id`, `customer_id`, `proposal_id` (IDs or `null`), `expires_at` (date or `null`), `created_at`. |
| `Project` | `id`, `customer` `{ id, name }`, `proposal_id`, `service` `{ id, name }`, `status`, `task_counts` `{ total, done, overdue }`, `next_due_date` (or `null`), `created_at`. `ProjectDetail` adds `tasks`. |
| `Task` | `id`, `project_id`, `title` (2–120), `assignee` (`{ id, name }` or `null`), `due_date`, `status`, `is_overdue`, `overdue_days` (integer ≥ 0), `source` (`template` or `manual`), `completed_at`. |
| `FinancialEntry` | `id`, `type`, `description` (2–120), `customer` (`{ id, name }` or `null`), `proposal_id` (or `null`), `amount_cents` (> 0), `due_date`, `status`, `is_overdue`, `paid_at` (or `null`), `created_by` (`{ type: agent or user, id, name }`), `created_at`. |
| `FinancialSummary` | `month` (`YYYY-MM`), `receivable_pending_cents`, `payable_pending_cents`, `overdue_cents`, `received_cents`. |
| `Notification` | `id`, `type` (see [notification types](#notification-types)), `title`, `message`, `target` (`{ type, id, attempt_number }`, where `attempt_number` is used only for runs), `is_read`, `read_at`, `created_at`. Notifications are scoped to the session user. |
| `ActivityEvent` | `id`, `type`, `label` (pt-BR sentence), `subject` `{ type, id, label }`, `actor` `{ type, id, name }`, `created_at`. |
| `DashboardSummary` | `period` (`today`, `7d`, `30d`, `90d`), `range` `{ start_date, end_date }`, `kpis` (`[{ key, label, value, previous_value, detail }]`), `funnel` (`[{ stage, count }]` in stage order), `leads_series` (`[{ date, count }]`, one entry per day for `today`, `7d`, and `30d` and one per ISO week for `90d`), `runs_by_status` `{ succeeded, failed, in_progress }`, `pending_items` (`[{ type, label, target }]`), `recent_activity` (up to 10 `ActivityEvent`). |
| `PlatformAgencySummary` | `id`, `name`, `plan_key`, `status`, `user_count`, `conversations_30d`, `conversation_limit_30d`, `admin_contact` `{ name, email }`, `created_at`. `PlatformAgencyDetail` adds `website`, `suspension_reason`, `onboarding` (progress), `usage_30d` `{ conversations, leads_created, proposals_sent, runs, runs_failed }`, and `status_history` (`[{ status, plan_key, reason, actor, created_at }]`). It never includes conversations, leads, proposals, or documents. |

## Endpoint catalog

Each table lists endpoint-specific input, success, and errors in addition to the shared conventions. Consumers are routes from the [route catalog](navigation-flow.md#page-and-route-catalog).

### Access, invitations, and demo

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-001 `POST /api/agency-registrations` | Create the agency (trial plan, `onboarding` status) and its administrator, then open a session · `/register` · FR-001, BR-001 | `agency_name` (2–100, trimmed), `name` (2–100, trimmed), `email` (valid, ≤ 254, trimmed and lowercased), `password` (8–64, not all whitespace, not trimmed) | `201 DemoSession`, `home_path: /onboarding` | `409 EMAIL_ALREADY_EXISTS` with an `email` error |
| API-002 `POST /api/auth/login` | Open a session · `/login` · FR-002, BR-005 | `email`, `password` (non-blank, ≤ 64) | `200 DemoSession` | `401 INVALID_CREDENTIALS`; `403 ACCOUNT_DEACTIVATED`; `403 AGENCY_SUSPENDED` |
| API-003 `POST /api/auth/logout` | End the session · user menu · FR-002 | No body | `200 { "signed_out": true }` | — |
| API-004 `GET /api/session` | Restore the session on load · app shell · FR-002 | — | `200 DemoSession` | — |
| API-005 `GET /api/public/invitations/{token}` | Show an invitation · `/invitations/:token` · FR-004 | `token` | `200` public invitation | `404 INVITATION_NOT_FOUND` |
| API-006 `POST /api/public/invitations/{token}/accept` | Create the account from an invitation and open its session · `/invitations/:token` · FR-004, BR-004 | `name` (2–100), `password` (8–64) | `201 DemoSession`, `home_path: /dashboard` | `404 INVITATION_NOT_FOUND`; `409 INVITATION_UNAVAILABLE`; `409 EMAIL_ALREADY_EXISTS` |
| API-007 `POST /api/demo/reset` | Restore the seed and end all sessions · user menu, `/login` · FR-039, BR-026 | No body; no session required | `200 { "reset_at": "<timestamp>" }` | — |

Example registration and the resulting session:

```json
{
  "agency_name": "Agência Ipê",
  "name": "Aline Pires",
  "email": "aline@ipe.example.test",
  "password": "Ipe-demo-26"
}
```

```json
{
  "session_key": "demo_session_7f3a",
  "user": {
    "id": "usr_ipe_aline",
    "agency_id": "agency_ipe",
    "name": "Aline Pires",
    "email": "aline@ipe.example.test",
    "role": "admin",
    "status": "active",
    "created_at": "2026-12-15T13:00:00Z",
    "last_sign_in_at": "2026-12-15T13:00:00Z"
  },
  "agency": {
    "id": "agency_ipe",
    "name": "Agência Ipê",
    "website": null,
    "contact_email": "aline@ipe.example.test",
    "plan_key": "trial",
    "status": "onboarding",
    "suspension_reason": null,
    "trial_ends_at": "2026-12-29",
    "onboarding": { "current_step": 1, "completed_steps": [], "skipped_steps": [], "completed_at": null },
    "created_at": "2026-12-15T13:00:00Z"
  },
  "home_path": "/onboarding"
}
```

### Agency settings and onboarding

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-008 `GET /api/agency` | Read the profile and onboarding progress · settings, onboarding, shell · FR-003, FR-007 | — | `200 Agency` | — |
| API-009 `PATCH /api/agency` **Admin** | Update the profile · `/settings/agency`, onboarding step 1 · FR-007 | Any of `name` (2–100), `website` (URL or `null`), `contact_email` | `200 Agency` | — |
| API-010 `POST /api/agency/onboarding/progress` **Admin** | Record a completed or skipped step · `/onboarding` · FR-003, BR-003 | `step` (1–5), `action` (`completed` or `skipped`; steps 1–2 accept only `completed`) | `200 Agency` with `current_step` set to the next step | `409 ONBOARDING_INCOMPLETE` if step 1 or 2 is marked completed without its requirement (at least one active service, or WhatsApp connected) |
| API-011 `POST /api/agency/onboarding/complete` **Admin** | Finish onboarding; status becomes `active` · `/onboarding` · FR-003, BR-003 | No body | `200 Agency` | `409 ONBOARDING_INCOMPLETE` with an error per missing item (`profile`, `services`, `whatsapp`) |
| API-012 `GET /api/services` | List services · settings, agents, proposal editor, onboarding · FR-007 | `status` (`active` or `archived`; default all), `order_by` `name`/`created_at` (default `name asc`) | `200` paginated `Service` | — |
| API-013 `POST /api/services` **Admin** | Create a service · `/settings/agency`, onboarding · FR-007 | All writable `Service` fields except `status` | `201 Service` | — |
| API-014 `PATCH /api/services/{service_id}` **Admin** | Edit, archive, or restore · `/settings/agency` · FR-007 | Any writable `Service` field, including `status` | `200 Service` | `409 SERVICE_IN_USE` when archiving the last active service |
| API-015 `GET /api/team-members` | List users for owner and assignee pickers and for team management · CRM, conversations, tasks, `/settings/team` · FR-004, FR-019 | `status` (default `active`); `search` by name or e-mail | `200` paginated `User` | — |
| API-016 `PATCH /api/team-members/{user_id}` **Admin** | Change role or status · `/settings/team` · FR-004, BR-002 | `role` and/or `status` | `200 User` | `409 LAST_ADMIN`; `409 SELF_CHANGE_NOT_ALLOWED`; `409 PLAN_USER_LIMIT_REACHED` when reactivating above the limit |
| API-017 `GET /api/invitations` **Admin** | List invitations · `/settings/team` · FR-004 | `status` (default `pending`) | `200` paginated `Invitation` | — |
| API-018 `POST /api/invitations` **Admin** | Invite a person · `/settings/team`, onboarding step 5 · FR-004, BR-004 | `email`, `role` | `201 Invitation` with `invite_path` | `409 EMAIL_ALREADY_EXISTS`; `409 INVITATION_ALREADY_PENDING`; `409 PLAN_USER_LIMIT_REACHED` |
| API-019 `POST /api/invitations/{invitation_id}/cancel` **Admin** | Cancel a pending invitation · `/settings/team` · FR-004 | No body | `200 Invitation` | `409 INVALID_STATUS_TRANSITION` if not pending |
| API-020 `GET /api/agent-settings` | Read the assistant and agent settings (members read; the simulator uses them) · `/settings/agents`, onboarding step 3 · FR-008 | — | `200 AgentSettings` | — |
| API-021 `PATCH /api/agent-settings/assistant` **Admin** | Update the assistant · `/settings/agents` · FR-008 | Any of `assistant_name`, `tone`, `greeting_message` | `200 AgentSettings` | — |
| API-022 `PATCH /api/agent-settings/agents/{agent_key}` **Admin** | Update one agent (`commercial`, `support`, `projects`, `administrative`) · `/settings/agents` · FR-008, BR-010 | Any field of that agent; arrays are replaced as a whole | `200 AgentSettings` | `400` for a disabled or optional `need`/`service`, duplicate positions, more than 5 custom questions, or duplicate FAQ keywords |
| API-023 `GET /api/integrations` | Read the simulated integrations · `/settings/integrations`, simulator, onboarding · FR-009 | — | `200 Integrations` | — |
| API-024 `PATCH /api/integrations/whatsapp` **Admin** | Connect or disconnect · `/settings/integrations`, onboarding step 2 · FR-009, BR-006 | `status`; `phone_number` (E.164, required to connect) | `200 Integrations` | — |
| API-025 `PATCH /api/integrations/storage` **Admin** | Configure storage · `/settings/integrations`, onboarding step 4 · FR-009, BR-018 | Any of `root_folder`, `status`, `simulate_unavailable` | `200 Integrations` | — |
| API-026 `GET /api/plan-usage` **Admin** | Show the plan and usage · `/settings/plan`, `/settings/team` · FR-009, BR-025 | — | `200 PlanUsage` | — |

### Dashboard

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-027 `GET /api/dashboard` | KPIs, charts, pending items, and activity · `/dashboard` · FR-032, BR-021 | `period` (`today`, `7d`, `30d`, or `90d`; default `30d`) | `200 DashboardSummary` | — |

### Conversations and simulator

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-028 `GET /api/conversations` | List conversations · `/conversations`, simulator contact picker · FR-015 | `search` (name or phone digits), `mode`, `topic`, `assigned_to_me` (`true`), `order_by` `updated_at`/`created_at` (default `updated_at desc`) | `200` paginated `ConversationSummary` | — |
| API-029 `GET /api/conversations/{conversation_id}` | Read a thread · `/conversations/:id`, `/simulator` · FR-015, FR-033 | — | `200 Conversation` | — |
| API-030 `POST /api/conversations/{conversation_id}/takeover` | Assign the conversation to the session user; mode `human` · `/conversations/:id` · FR-014, BR-007 | `force` (boolean, default `false`) | `200 Conversation` with a system message | `409 CONVERSATION_ALREADY_ASSIGNED` when another user holds it and `force` is false |
| API-031 `POST /api/conversations/{conversation_id}/release` | Return the conversation to the agent; the assistant asks the pending question again, if any · `/conversations/:id` · FR-014 | No body | `200 Conversation` | `409 CONVERSATION_NOT_ASSIGNED` |
| API-032 `POST /api/conversations/{conversation_id}/messages` | Send a team reply · `/conversations/:id` · FR-014 | `body` (1–1000), `client_message_id` (string, 8–64) | `201 Message`; repeating a `client_message_id` returns `200` with the original | `409 CONVERSATION_NOT_ASSIGNED`; `409 WHATSAPP_DISCONNECTED` |
| API-033 `GET /api/simulator/scenarios` | List scenarios with availability and progress · `/simulator` · FR-010 | — | `200 { "items": [{ key, name, description, contact, status: available, in_progress, completed or unavailable, step, total_steps, unavailable_reason, conversation_id }] }` | — |
| API-034 `POST /api/simulator/messages` | Deliver a contact message and run the assistant · `/simulator` · FR-010–FR-012, FR-016–FR-018, FR-022, FR-027 | `client_message_id` (8–64); `body` (1–1000); either `conversation_id`, or `contact` `{ name (2–60), phone (E.164) }` for a new thread (an existing phone reuses its thread) | `201 SimulatorResult`; a repeated `client_message_id` returns `200` with the original result | `409 WHATSAPP_DISCONNECTED`; `409 AGENCY_UNAVAILABLE` |
| API-035 `POST /api/simulator/scenarios/{scenario_key}/advance` | Send the next scripted contact message through the same engine · `/simulator` · FR-010 | `expected_step` (positive integer) | `200 SimulatorResult` plus `scenario` progress. An `expected_step` lower than the current step returns the current state without replaying. | `409 SCENARIO_UNAVAILABLE`; `409 SCENARIO_STEP_CONFLICT`; `409 WHATSAPP_DISCONNECTED` |

`SimulatorResult` is `{ conversation: Conversation, new_messages: Message[], effects: [{ type, label, target }] }`. Effect types: `lead_created`, `lead_reused`, `brief_updated`, `brief_completed`, `lead_qualified`, `lead_not_qualified`, `proposal_generated`, `support_request_opened`, `support_request_resolved`, `human_requested`, `proposal_accepted`, `proposal_declined`, `negotiation_requested`, `automation_triggered`, `customer_created`, `project_created`, `financial_entry_created`. A message and all its effects are committed together.

Example API-034 request and result for the first SIM-01 message in the Horizonte workspace:

```json
{
  "client_message_id": "sim_msg_0001",
  "contact": { "name": "Nina Costa", "phone": "+5500900000201" },
  "body": "Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal."
}
```

```json
{
  "conversation": {
    "id": "conv_horizon_0011",
    "contact": { "name": "Nina Costa", "phone": "+5500900000201" },
    "lead_id": "lead_horizon_0011",
    "customer_id": null,
    "mode": "agent",
    "assigned_to": null,
    "last_topic": "commercial",
    "last_message_preview": "Qual é o nome da sua empresa?",
    "last_message_at": "2026-12-15T13:10:01Z",
    "created_at": "2026-12-15T13:10:00Z",
    "updated_at": "2026-12-15T13:10:01Z",
    "messages": [
      { "id": "msg_0101", "sender_type": "contact", "author": null, "body": "Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal.", "attachments": [], "created_at": "2026-12-15T13:10:00Z" },
      { "id": "msg_0102", "sender_type": "assistant", "author": null, "body": "Oi, Nina! Eu sou a Iara, da Agência Horizonte. Ótimo! Vou fazer algumas perguntas rápidas para entender melhor.\nQual é o nome da sua empresa?", "attachments": [], "created_at": "2026-12-15T13:10:01Z" }
    ],
    "pending_question": { "key": "company", "label": "Empresa" },
    "brief": {
      "id": "brief_horizon_0011",
      "lead_id": "lead_horizon_0011",
      "conversation_id": "conv_horizon_0011",
      "status": "in_progress",
      "answers": [
        { "key": "company", "label": "Empresa", "required": true, "value": null, "value_label": null },
        { "key": "need", "label": "Necessidade", "required": true, "value": "Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal.", "value_label": "Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal." },
        { "key": "service", "label": "Serviço de interesse", "required": true, "value": null, "value_label": null },
        { "key": "goal", "label": "Objetivo", "required": true, "value": null, "value_label": null },
        { "key": "budget_range", "label": "Faixa de investimento", "required": true, "value": null, "value_label": null },
        { "key": "timing", "label": "Prazo desejado", "required": false, "value": null, "value_label": null }
      ],
      "completed_at": null,
      "updated_at": "2026-12-15T13:10:01Z"
    },
    "open_proposal": null,
    "support_requests": []
  },
  "new_messages": [
    { "id": "msg_0101", "sender_type": "contact", "author": null, "body": "Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal.", "attachments": [], "created_at": "2026-12-15T13:10:00Z" },
    { "id": "msg_0102", "sender_type": "assistant", "author": null, "body": "Oi, Nina! Eu sou a Iara, da Agência Horizonte. Ótimo! Vou fazer algumas perguntas rápidas para entender melhor.\nQual é o nome da sua empresa?", "attachments": [], "created_at": "2026-12-15T13:10:01Z" }
  ],
  "effects": [
    { "type": "lead_created", "label": "Lead cadastrado: Nina Costa", "target": { "type": "lead", "id": "lead_horizon_0011" } }
  ]
}
```

### CRM

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-036 `GET /api/leads` | Lead list view · `/crm/leads?view=list` · FR-019 | `search` (name, company, or phone), `stage`, `owner_id` (or `none`), `qualification`, `source`, `order_by` `created_at`/`updated_at`/`name` (default `updated_at desc`) | `200` paginated `Lead` | — |
| API-037 `GET /api/lead-pipeline` | Board view · `/crm/leads?view=board`, dashboard funnel · FR-019 | `search`, `owner_id`, `qualification` | `200 { "stages": [{ stage, count, items: Lead[] (up to 50, newest updated first) }] }` | — |
| API-038 `POST /api/leads` | Manual lead · `/crm/leads` · FR-019, BR-009 | `name` (2–100), `phone` (E.164), `company`, `email`, `owner_id`, `notes` (optional) | `201 Lead` (`source: manual`, `stage: new`, `qualification: pending`, empty brief created) | `409 PHONE_HAS_OPEN_LEAD` with the existing `lead_id` in the error |
| API-039 `GET /api/leads/{lead_id}` | Lead detail · `/crm/leads/:id` · FR-020, FR-033 | — | `200 LeadDetail` | — |
| API-040 `PATCH /api/leads/{lead_id}` | Edit data or owner · `/crm/leads/:id` · FR-019 | Any of `name`, `company`, `email`, `owner_id` (or `null`), `notes` | `200 Lead` | — |
| API-041 `POST /api/leads/{lead_id}/stage` | Move stage, mark lost, or reopen · board, list, lead detail · FR-019, BR-017 | `stage`; `lost_reason` `{ code, note }` required for `lost` | `200 Lead` | `409 INVALID_STAGE_TRANSITION` (for example, a manual move to `won`, or leaving `won`) |
| API-042 `POST /api/leads/{lead_id}/qualify` | Manual qualification; if the brief is complete and there is no open proposal, generates the proposal · lead detail · FR-018, BR-011 | No body | `200 LeadDetail` | `409 INVALID_STATUS_TRANSITION` unless the lead is `not_qualified` |
| API-043 `PATCH /api/briefs/{brief_id}` | Edit brief answers; completion and qualification are reevaluated (no automatic proposal after a manual edit) · lead and conversation detail · FR-017, BR-010 | `answers` `[{ key, value }]` (valid keys only; `service` must be an active service ID; `budget_range` must be a budget key) | `200 Brief` | — |
| API-044 `POST /api/briefs/{brief_id}/proposals` | Generate a proposal manually · lead detail · FR-022, BR-012 | No body | `201 Proposal` | `409 BRIEF_INCOMPLETE`; `409 OPEN_PROPOSAL_EXISTS`; `409 INVALID_STATUS_TRANSITION` if the lead is `not_qualified` (qualify first) |
| API-045 `GET /api/customers` | Customer list · `/crm/customers` · FR-021 | `search`, `order_by` `name`/`customer_since` (default `name asc`) | `200` paginated `Customer` | — |
| API-046 `GET /api/customers/{customer_id}` | Customer detail · `/crm/customers/:id` · FR-021 | — | `200 CustomerDetail` | — |

### Proposals

All decision endpoints are **Admin** and take the `version` the user saw. If a newer version exists, they return `409 VERSION_CONFLICT`. If the status does not allow the action (BR-013), they return `409 INVALID_STATUS_TRANSITION`.

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-047 `GET /api/proposals` | List proposals · `/proposals`, dashboard · FR-023 | `search` (title, lead, company, number), `status`, `order_by` `updated_at`/`created_at` (default `updated_at desc`) | `200` paginated `ProposalSummary` | — |
| API-048 `GET /api/proposals/{proposal_id}` | Detail · `/proposals/:id` · FR-024, FR-033 | `version` (optional, an existing number) | `200 Proposal` | — |
| API-049 `POST /api/proposals/{proposal_id}/versions` **Admin** | Save an edit as a new version. Allowed in `pending_review` (status stays the same) and in `sent` or `expired` (status returns to `pending_review`; event `reopened`) · `/proposals/:id` · FR-024, BR-013 | `base_version` and every editable `ProposalVersion` field: `title`, `scope_summary`, `items`, `discount_percent`, `deliverables`, `validity_days`, `payment_terms`, `notes` | `201 Proposal` | `409 VERSION_CONFLICT`; `409 INVALID_STATUS_TRANSITION` |
| API-050 `POST /api/proposals/{proposal_id}/adjustment-requests` **Admin** | Ask the agent for a new version; status `adjusting` for 2 demo seconds · `/proposals/:id` · FR-024, BR-013 | `base_version`, `instructions` (5–500), optional `discount_percent` (0–30), `add_service_ids`, `remove_item_ids`, `validity_days`; at least one structured change or the instructions | `200 Proposal` (`adjusting`) | `409 VERSION_CONFLICT`; `409 INVALID_STATUS_TRANSITION` |
| API-051 `POST /api/proposals/{proposal_id}/approve` **Admin** | Approve the version and trigger `organize_proposal_documents` if active · `/proposals/:id` · FR-025, BR-014 | `version` | `200 { "proposal": Proposal, "automation_run": AutomationRun or null }`; repeating returns the same run | `409 VERSION_CONFLICT`; `409 INVALID_STATUS_TRANSITION` |
| API-052 `POST /api/proposals/{proposal_id}/reject` **Admin** | Reject; the lead returns to `qualified` · `/proposals/:id` · FR-025, BR-014 | `version`, `reason_code`, `note` (required when `other`, up to 500) | `200 Proposal` | `409 VERSION_CONFLICT`; `409 INVALID_STATUS_TRANSITION` |
| API-053 `POST /api/proposals/{proposal_id}/send` **Admin** | Send through the simulated WhatsApp · `/proposals/:id` · FR-026, BR-015 | `version` | `200 Proposal` (`sent`, `valid_until` set); the conversation gains the attachment message, and a `waiting_human` conversation returns to `agent` so the assistant can recognize the response (a `human` conversation stays with its assignee) | `409 WHATSAPP_DISCONNECTED`; `409 VERSION_CONFLICT`; `409 INVALID_STATUS_TRANSITION` |
| API-054 `POST /api/proposals/{proposal_id}/responses` **Admin** | Record the client's response manually · `/proposals/:id` · FR-027, BR-016 | `type` (`accepted`, `declined`, `negotiation`), `note` (up to 500), `lost_reason_code` (required for `declined`) | `200 Proposal` | `409 INVALID_STATUS_TRANSITION` unless `sent` |

Approval, sending, and responses apply all of their effects in one commit (lead stage, customer, runs, project, financial entry, notifications, activity). Example API-048 response for the seeded proposal awaiting review:

```json
{
  "id": "prop_horizon_pedal",
  "number": "PROP-0008",
  "title": "Proposta preliminar — Pedal Urbano",
  "lead": { "id": "lead_horizon_pedal", "name": "Otávio Reis", "company": "Pedal Urbano" },
  "status": "pending_review",
  "current_version": 1,
  "totals": { "monthly_cents": 300000, "one_time_cents": 0 },
  "valid_until": null,
  "updated_at": "2026-12-14T13:20:00Z",
  "brief_id": "brief_horizon_pedal",
  "conversation_id": "conv_horizon_pedal",
  "version": {
    "number": 1,
    "title": "Proposta preliminar — Pedal Urbano",
    "scope_summary": "Tráfego pago para Pedal Urbano, com foco em: aumentar os agendamentos de revisão de bicicletas.",
    "items": [
      { "id": "item_pedal_1", "service_id": "svc_horizon_ads", "description": "Tráfego pago", "billing_type": "monthly", "quantity": 1, "unit_price_cents": 300000 }
    ],
    "discount_percent": 0,
    "totals": { "monthly_cents": 300000, "one_time_cents": 0 },
    "deliverables": ["Planejamento de campanhas", "Configuração de anúncios", "Relatório quinzenal"],
    "validity_days": 15,
    "payment_terms": "Pagamento mensal via boleto, com vencimento no dia 10.",
    "notes": "Proposta preliminar gerada automaticamente a partir do briefing. Revise antes de enviar.",
    "created_by": { "type": "agent", "id": null, "name": "Agente comercial" },
    "change_summary": "Versão inicial gerada a partir do briefing.",
    "created_at": "2026-12-14T13:20:00Z"
  },
  "versions": [
    { "number": 1, "created_at": "2026-12-14T13:20:00Z", "created_by": { "type": "agent", "id": null, "name": "Agente comercial" }, "change_summary": "Versão inicial gerada a partir do briefing." }
  ],
  "events": [
    { "id": "pev_pedal_1", "type": "generated", "version": 1, "actor": { "type": "agent", "id": null, "name": "Agente comercial" }, "note": null, "created_at": "2026-12-14T13:20:00Z" }
  ],
  "approved_by": null,
  "approved_at": null,
  "sent_at": null,
  "decided_at": null,
  "rejection": null,
  "client_response": null,
  "automation_run_id": null,
  "created_at": "2026-12-14T13:20:00Z"
}
```

Example API-050 request (adjustment with a 10% discount):

```json
{
  "base_version": 1,
  "instructions": "Aplicar desconto de lançamento e reforçar o relatório quinzenal no escopo.",
  "discount_percent": 10
}
```

The agent's new version applies the structured changes. Its `change_summary` lists them and quotes the instructions, for example `Ajustes do agente: desconto de 10%. Instruções: "Aplicar desconto…"`. The instructions are not interpreted beyond that (AS-11).

### Support requests

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-055 `GET /api/support-requests` | List · `/support-requests`, customer detail · FR-013 | `search` (protocol, subject, contact), `status`, `category`, `assigned_to_me`, `customer_id`, `order_by` `created_at`/`updated_at` (default `updated_at desc`) | `200` paginated `SupportRequest` | — |
| API-056 `GET /api/support-requests/{request_id}` | Detail · `/support-requests/:id` · FR-013 | — | `200 SupportRequest` | — |
| API-057 `PATCH /api/support-requests/{request_id}` | Change status, assignee, or resolution. Resolving sends `Sua solicitação {protocol} foi concluída: {note}` to the contact · `/support-requests/:id` · FR-013, BR-022 | Any of `status`, `assignee_id` (or `null`), `resolution_note` (required to resolve, 5–500) | `200 SupportRequest` | `409 INVALID_STATUS_TRANSITION`; `409 WHATSAPP_DISCONNECTED` when resolving (the note cannot be delivered) |

### Automations

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-058 `GET /api/automations` | Catalog · `/automations` · FR-028 | — | `200 { "items": Automation[] }` | — |
| API-059 `GET /api/automations/{automation_id}` | Detail · `/automations/:id` · FR-028 | — | `200 Automation` | — |
| API-060 `PATCH /api/automations/{automation_id}` **Admin** | Activate, deactivate, or change the folder pattern · catalog, detail · FR-028, BR-018 | Any of `is_active`, `folder_pattern` (only known tokens) | `200 Automation` | — |
| API-061 `GET /api/automation-runs` | History · `/automations/runs`, automation detail, dashboard · FR-030 | `automation_id`, `status`, `origin_id`, `order_by` `updated_at`/`created_at` (default `updated_at desc`) | `200` paginated `AutomationRun` without `attempts[].steps` | — |
| API-062 `GET /api/automation-runs/{run_id}` | Detail · `/automations/runs/:id` · FR-029, FR-030 | — | `200 AutomationRun` | — |
| API-063 `POST /api/automation-runs/{run_id}/retry` | Queue a new attempt · run detail · FR-030, BR-018 | No body | `200 AutomationRun` | `409 RETRY_NOT_ALLOWED` |

Example API-062 response after the seeded Nery run is retried successfully:

```json
{
  "id": "run_horizon_nery_docs",
  "automation": { "id": "aut_horizon_docs", "key": "organize_proposal_documents", "name": "Organizar documentos da proposta" },
  "origin": { "type": "proposal", "id": "prop_horizon_nery", "label": "PROP-0005 · Nery Advocacia" },
  "status": "succeeded",
  "attempt_count": 2,
  "attempts": [
    {
      "number": 1,
      "status": "failed",
      "queued_at": "2026-12-04T13:00:00Z",
      "started_at": "2026-12-04T13:00:02Z",
      "finished_at": "2026-12-04T13:00:04Z",
      "failure_reason": "O armazenamento simulado estava indisponível.",
      "steps": [
        { "name": "Acessar armazenamento", "status": "failed" },
        { "name": "Criar pasta comercial", "status": "skipped" },
        { "name": "Salvar briefing", "status": "skipped" },
        { "name": "Salvar proposta", "status": "skipped" }
      ]
    },
    {
      "number": 2,
      "status": "succeeded",
      "queued_at": "2026-12-15T13:20:00Z",
      "started_at": "2026-12-15T13:20:02Z",
      "finished_at": "2026-12-15T13:20:04Z",
      "failure_reason": null,
      "steps": [
        { "name": "Acessar armazenamento", "status": "succeeded" },
        { "name": "Criar pasta comercial", "status": "succeeded" },
        { "name": "Salvar briefing", "status": "succeeded" },
        { "name": "Salvar proposta", "status": "succeeded" }
      ]
    }
  ],
  "output": {
    "folder_path": "MarketingFlow/Agência Horizonte/Comercial/Nery Advocacia",
    "files": [
      { "document_id": "doc_horizon_0012", "name": "briefing-nery-advocacia.pdf" },
      { "document_id": "doc_horizon_0013", "name": "proposta-nery-advocacia-v2.pdf" }
    ]
  },
  "created_at": "2026-12-04T13:00:00Z",
  "updated_at": "2026-12-15T13:20:04Z"
}
```

### Notifications

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-064 `GET /api/notifications` | Session user's notifications · `/notifications`, bell popover · FR-031 | `unread_only` (`true`), `order_by` `created_at` (default `desc`) | `200` paginated `Notification` | — |
| API-065 `GET /api/notifications/unread-count` | Badge · shell · FR-031 | — | `200 { "unread_count": 4 }` | — |
| API-066 `POST /api/notifications/{notification_id}/read` | Mark one as read · bell, list, opening a target · FR-031 | No body | `200 Notification` | — |
| API-067 `POST /api/notifications/read-all` | Mark all as read · `/notifications` · FR-031 | No body | `200 { "updated": 4 }` | — |

```json
{
  "id": "ntf_horizon_lia_0021",
  "type": "proposal_review_requested",
  "title": "Proposta para revisar",
  "message": "PROP-0008 · Pedal Urbano foi gerada pelo agente comercial e aguarda revisão.",
  "target": { "type": "proposal", "id": "prop_horizon_pedal", "attempt_number": null },
  "is_read": false,
  "read_at": null,
  "created_at": "2026-12-14T13:20:00Z"
}
```

### Projects (Should)

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-068 `GET /api/projects` | List · `/projects`, customer detail · FR-034 | `status`, `customer_id`, `search`, `order_by` `created_at`/`next_due_date` (default `next_due_date asc`, nulls last) | `200` paginated `Project` | — |
| API-069 `GET /api/projects/{project_id}` | Detail with tasks · `/projects/:id` · FR-034 | — | `200 ProjectDetail` | — |
| API-070 `POST /api/projects/{project_id}/tasks` | Add a manual task · `/projects/:id` · FR-034 | `title`, `due_date`, `assignee_id` (optional) | `201 Task`; a completed project returns to `active` | — |
| API-071 `PATCH /api/tasks/{task_id}` | Update a task · `/projects/:id` · FR-034, BR-023 | Any of `status`, `assignee_id`, `due_date`, `title` | `200 Task` | — |

### Administrative (Should, Admin)

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-072 `GET /api/documents` | Repository; lead and customer detail use it with filters (members may read these filtered views) · `/administrative/documents`, lead, customer · FR-035 | `search`, `category`, `customer_id`, `lead_id`, `origin`, `order_by` `created_at`/`name` (default `created_at desc`) | `200` paginated `Document` | `403 FORBIDDEN` for members without `lead_id` or `customer_id` |
| API-073 `POST /api/documents` **Admin** | Register a fictional document; the agent sets the category (BR-024) · `/administrative/documents` · FR-035 | `name` (3–120, with an extension), `customer_id` or `lead_id` (optional), `expires_at` (optional) | `201 Document` | — |
| API-074 `GET /api/financial-entries` **Admin** | Entries · `/administrative/financial` · FR-036 | `type`, `status` (`pending`, `paid`, `overdue`), `customer_id`, `order_by` `due_date`/`created_at` (default `due_date asc`) | `200` paginated `FinancialEntry` | — |
| API-075 `POST /api/financial-entries` **Admin** | New entry · `/administrative/financial` · FR-036 | `type`, `description`, `amount_cents`, `due_date`, `customer_id` (optional) | `201 FinancialEntry` | — |
| API-076 `PATCH /api/financial-entries/{entry_id}` **Admin** | Edit or mark paid · `/administrative/financial` · FR-036 | Any of `description`, `amount_cents`, `due_date`, `status` (`paid` or `pending`) | `200 FinancialEntry` | — |
| API-077 `GET /api/financial-summary` **Admin** | Month summary · `/administrative/financial` · FR-036 | `month` (`YYYY-MM`, default current) | `200 FinancialSummary` | — |

### Platform (Should)

| ID · method and path | Purpose · consumers | Input | Success | Specific errors |
| --- | --- | --- | --- | --- |
| API-078 `GET /api/platform/overview` | Overview · `/platform` · FR-037 | — | `200 { agency_counts: { onboarding, active, suspended }, conversations_30d, runs_30d, run_failure_rate_30d, agencies_over_limit: PlatformAgencySummary[] }` | — |
| API-079 `GET /api/platform/agencies` | List · `/platform/agencies` · FR-037 | `search`, `status`, `plan_key`, `over_limit` (`true`), `order_by` `name`/`created_at` (default `name asc`) | `200` paginated `PlatformAgencySummary` | — |
| API-080 `GET /api/platform/agencies/{agency_id}` | Detail · `/platform/agencies/:id` · FR-038 | — | `200 PlatformAgencyDetail` | — |
| API-081 `PATCH /api/platform/agencies/{agency_id}` | Change the plan · `/platform/agencies/:id` · FR-038, BR-025 | `plan_key` | `200 PlatformAgencyDetail` | — |
| API-082 `POST /api/platform/agencies/{agency_id}/suspend` | Suspend · `/platform/agencies/:id` · FR-038, BR-005 | `reason` (5–300) | `200 PlatformAgencyDetail`; sessions of that agency fail with `403 AGENCY_SUSPENDED` from then on | `409 INVALID_STATUS_TRANSITION` if already suspended |
| API-083 `POST /api/platform/agencies/{agency_id}/reactivate` | Reactivate to the status before suspension (`onboarding` or `active`) · `/platform/agencies/:id` · FR-038 | No body | `200 PlatformAgencyDetail` | `409 INVALID_STATUS_TRANSITION` unless suspended |
| API-084 `GET /api/plans` | Plan catalog; no session required, so registration can show the trial plan · `/platform/plans`, `/settings/plan`, `/register` · FR-037 | — | `200 { "items": Plan[] }` | — |

## Simulated assistant rules

The assistant is a deterministic rule engine (AS-05); it does not use a language model. Text matching normalizes to lowercase, removes accents, and trims. Keywords match substrings.

### Message handling order (BR-008)

When a contact message arrives in a conversation in `agent` mode, the assistant checks, in order:

1. **Human request.** Matches `falar com uma pessoa`, `falar com alguem`, `atendente`, `atendimento humano`, or `falar com a equipe`. The conversation moves to `waiting_human`, the assistant replies with the handoff message, and all users receive `human_requested`.
2. **Pending question.** If a brief question or menu is pending, treat the message as its answer (see [brief collection](#brief-collection)).
3. **Proposal response.** If the contact's lead has a proposal with status `sent`, check in this order: declined (`nao vamos seguir`, `nao tenho interesse`, `nao aceito`, `recuso`, `desisto`), then negotiation (`desconto`, `negociar`, `valor alto`, `mais barato`, `condicao melhor`), then accepted (`aceito`, `aceitamos`, `aprovado`, `aprovamos`, `fechado`, `pode seguir`, `vamos fechar`). Apply BR-016.
4. **Tracking.** Matches `andamento`, `status`, `protocolo`, `minha solicitacao`, or `ATD-` followed by four digits. Reply with the open and in-progress requests of that phone (`• ATD-0002 — {subject}: Em andamento`) or `Não encontrei solicitações abertas para este número.`
5. **Knowledge base.** The first FAQ entry, in list order, with a matching keyword. Reply with its answer and create a support request with status `resolved` and `resolved_by_agent: true`. Requires an active support agent.
6. **Commercial interest.** Matches `orcamento`, `proposta`, `contratar`, `preco`, `quanto custa`, `divulgar`, `campanha`, `marketing`, or any keyword of an active service. Start or continue the commercial flow. Requires an active commercial agent.
7. **Support request.** Matches `alterar`, `alteracao`, `trocar`, `ajuste`, `problema`, `erro`, `nao esta funcionando`, `suporte`, `boleto`, `fatura`, `nota fiscal`; or the phone belongs to a customer. Open a request (category from keywords: `alter`/`troc`/`ajuste` → `change`; `problema`/`erro`/`funcionando` → `issue`; `boleto`/`fatura`/`nota fiscal` → `billing`; otherwise `question`). The subject is the first 80 characters. Reply `Registrei sua solicitação {protocol}. Nossa equipe retorna {response_time_text}.` All users receive `support_request_opened`. Requires an active support agent.
8. **Not understood.** Reply with the menu `Desculpe, não entendi. Posso ajudar com:\n1. Contratar um serviço\n2. Acompanhar ou abrir uma solicitação\n3. Falar com a equipe`. Answers `1`, `2`, and `3` lead, respectively, to `Conte em poucas palavras do que você precisa.` (the next message is treated as a commercial need), to `Descreva sua solicitação ou informe o protocolo.` (the next message is handled as tracking or as a support request), or to a human request. A second unrecognized message in a row (including an invalid menu answer) triggers the human handoff.

If the agent needed for steps 5–7 is inactive, the conversation moves to `waiting_human` instead (BR-006). In `waiting_human` and `human` modes, contact messages are only recorded. The first message of a new thread is preceded by the greeting.

### Brief collection

- **Lead creation (BR-009).** The first commercial message is the `need`, and the contact name comes from the WhatsApp profile entered in the simulator. The lead is created or reused at that point, and the brief starts with the current configuration. If the message matches the keywords of exactly one active service, `service` is prefilled. If the reused open lead already has a complete brief, the assistant replies `Já registramos seu pedido e nossa equipe vai considerar esta informação.`, adds the message to the lead timeline, and starts no new brief.
- **Questions.** The assistant asks each enabled, unanswered field in configured order, followed by the custom questions. Default question texts: `company` `Qual é o nome da sua empresa?`; `need` `Conte em poucas palavras do que você precisa.`; `service` `Qual destes serviços você procura?` followed by numbered active services; `goal` `Qual resultado você espera alcançar?`; `audience` `Quem é o público que você quer alcançar?`; `budget_range` `Qual faixa de investimento mensal você considera?` followed by numbered ranges; `timing` `Para quando você precisa?`; `links` `Tem site ou redes sociais para compartilhar?`. Optional questions add `(responda "pular" se preferir)`.
- **Answers.** Text answers are 1–500 characters. Option answers accept the number, the label, or a keyword. An invalid option answer repeats the question once; a second invalid answer triggers the human handoff. `pular` leaves an optional field empty.
- **Completion (BR-010, BR-011).** In the conversation, the brief becomes `complete` once the last enabled question has been answered or skipped and all required answers exist. A manual edit (API-043) completes it as soon as all required answers exist. Qualification then runs. A qualified lead gets a version 1 proposal (BR-012) and the reply `Recebemos todas as informações. Nossa equipe vai preparar uma proposta e retornar em breve.` A lead that is not qualified gets `Registramos suas informações e nossa equipe vai entrar em contato.`

### Tone templates

| Message | `formal` | `friendly` | `casual` |
| --- | --- | --- | --- |
| Greeting prefix | `Olá, {nome}. Sou {assistente}, assistente virtual da {agência}.` | `Oi, {nome}! Eu sou a {assistente}, da {agência}.` | `E aí, {nome}! Aqui é a {assistente}, da {agência}.` |
| Lead acknowledgement | `Perfeito. Farei algumas perguntas para entender sua necessidade.` | `Ótimo! Vou fazer algumas perguntas rápidas para entender melhor.` | `Show! Vou te fazer umas perguntas rápidas.` |
| Handoff | `Vou transferir seu atendimento para nossa equipe. Por favor, aguarde.` | `Vou chamar alguém da equipe para continuar o atendimento. Aguarde um momento, por favor.` | `Vou chamar alguém do time pra falar com você, só um instante!` |
| Acceptance | `Agradecemos o aceite. Nossa equipe entrará em contato com os próximos passos.` | `Que ótimo! Registramos o aceite da proposta. Nossa equipe vai entrar em contato para os próximos passos.` | `Que demais! Aceite registrado, já já o time te chama com os próximos passos.` |
| Refusal | `Compreendemos. Sua decisão foi registrada. Agradecemos o contato.` | `Entendido. Registramos sua decisão. Obrigado pelo contato!` | `Tranquilo, decisão registrada. Valeu pelo contato!` |

`{nome}` is the contact's first name. The configured `greeting_message` (default `Como posso ajudar você hoje?`) follows the greeting prefix on a first contact that is not yet commercial. Other replies use the texts given in this section.

### Proposal generation (BR-012)

- Title: `Proposta preliminar — {empresa}` (or the contact name if no company).
- Scope summary: `{serviço} para {empresa}, com foco em: {objetivo}.`
- Items: the brief's service at its reference price, quantity 1. Deliverables: the service's deliverables.
- Validity and payment terms come from the commercial agent settings. Notes: `Proposta preliminar gerada automaticamente a partir do briefing. Revise antes de enviar.`

## Automation catalog

| Key · name | Trigger | Steps | Default folder pattern | Output | Seed state |
| --- | --- | --- | --- | --- | --- |
| `create_lead_folder` · `Criar pasta do lead` | `lead_created` (WhatsApp or manual) | `Acessar armazenamento`, `Criar pasta do lead` | `Leads/{empresa}` | Folder only | Inactive |
| `organize_proposal_documents` · `Organizar documentos da proposta` | `proposal_approved` | `Acessar armazenamento`, `Criar pasta comercial`, `Salvar briefing`, `Salvar proposta` | `Comercial/{empresa}` | `briefing-{empresa}.pdf`, `proposta-{empresa}-v{n}.pdf` (category `commercial`) | Active |
| `setup_customer_workspace` · `Estruturar pasta do cliente` | `proposal_accepted` | `Acessar armazenamento`, `Criar pasta do cliente`, `Criar subpastas`, `Mover documentos comerciais` | `Clientes/{empresa}` | Subfolders `Briefing`, `Propostas`, `Contratos`, `Criativos`, `Financeiro`; the lead's commercial documents move into `Briefing` and `Propostas` | Active |

Paths are `{root_folder}/{pattern}`. `{empresa}` falls back to the contact name. File names use a lowercase, accent-free, hyphenated slug of the company. An attempt fails at `Acessar armazenamento`, and its other steps are `skipped`, when the storage is `disconnected` (`O armazenamento está desconectado.`) or `simulate_unavailable` is on (`O armazenamento simulado estava indisponível.`). Users receive `automation_failed`; administrators receive `automation_succeeded`.

## Notification types

| Type | Title | Recipients | Target |
| --- | --- | --- | --- |
| `lead_created` | `Novo lead` | Lead owner, or all active users if none | Lead |
| `proposal_review_requested` | `Proposta para revisar` | Administrators | Proposal |
| `proposal_adjusted` | `Nova versão pronta` | Administrators | Proposal |
| `proposal_accepted` / `proposal_declined` / `negotiation_requested` | `Proposta aceita` / `Proposta recusada` / `Cliente pediu negociação` | Administrators and the lead owner | Proposal |
| `proposal_expired` | `Proposta expirada` | Administrators | Proposal |
| `human_requested` | `Atendimento humano solicitado` | All active users | Conversation |
| `support_request_opened` | `Nova solicitação` | All active users | Support request |
| `automation_succeeded` / `automation_failed` | `Automação concluída` / `Falha na automação` | Administrators / all active users | Run and attempt |
| `task_overdue` | `Tarefa atrasada` | Task assignee (administrators if none) | Project |
| `financial_due_soon` / `financial_overdue` | `Vencimento próximo` / `Lançamento vencido` | Administrators | Financial entry (opens `/administrative/financial`) |
| `invitation_accepted` | `Convite aceito` | Administrators | Team |

## Dashboard metrics

The range follows BR-021. "Period" KPIs count events whose timestamp falls inside the range; "current" KPIs ignore the range and have `previous_value: null`.

| Key · label | Type | Definition | `detail` |
| --- | --- | --- | --- |
| `new_leads` · `Novos leads` | Period | Leads created | `null` |
| `proposals_pending_review` · `Propostas aguardando revisão` | Current | Proposals in `pending_review` or `adjusting` | `null` |
| `proposals_sent` · `Propostas enviadas` | Period | Proposal `sent` events (first send per version) | `null` |
| `proposals_accepted` · `Propostas aceitas` | Period | Proposal `accepted` events | `null` |
| `customers` · `Clientes` | Current | Customers | `null` |
| `automation_runs` · `Execuções de automação` | Period | Runs created in the range | `{succeeded}/{settled} concluídas` (success percentage of settled runs, by current status) |
| `conversations_waiting_human` · `Conversas aguardando humano` | Current | Conversations in `waiting_human` | `null` |
| `open_support_requests` · `Solicitações abertas` | Current | Requests in `open` or `in_progress` | `null` |

`funnel` counts current leads per stage. `runs_by_status` counts runs created in the range by current status. `pending_items` lists, oldest first, proposals in `pending_review`, conversations in `waiting_human`, runs whose latest attempt failed, and open requests with no assignee. Members get the same list, with proposal items opening the read-only view. `recent_activity` holds the ten newest agency events.

## Fictional fixtures

The seed is regenerated on every reset with timestamps relative to the reset day **D0** (America/Sao_Paulo). An event at `D-n` happens at 10:00 local time plus its listed minutes. An event at `D0` happens at the reset time minus its listed minutes, never before 00:00 of D0. All names, e-mails, and phone numbers are fictional. Phones use the nonexistent area code `00`.

### Plans

| Key · name | Users | Conversations (30 days) | Trial days |
| --- | --- | --- | --- |
| `trial` · Teste gratuito | 2 | 5 | 14 |
| `essential` · Essencial | 3 | 50 | — |
| `professional` · Profissional | 5 | 200 | — |
| `agency_plus` · Agência+ | 15 | 1000 | — |

Plan names and limits are placeholders pending PD-05. A conversation counts toward usage when it has at least one contact message in D-29..D0.

### Accounts and agencies

| Agency (status · plan) | User · role | Sign-in | Notes |
| --- | --- | --- | --- |
| — (platform) | Rafael Nunes · `platform_admin` | `plataforma@marketingflow.example.test` / `Plataforma-demo-26` | Lands on `/platform`. |
| `agency_horizon` Agência Horizonte (`active` · `professional`) | Lia Martins · `admin` | `horizonte@example.test` / `Horizonte-demo-26` | Main demo workspace. |
| | Bruno Teles · `member` | `bruno@horizonte.example.test` / `Bruno-demo-26` | |
| | Pending invitation `carol@horizonte.example.test` (`member`) | Link `/invitations/convite-horizonte-carol`, expires D+5 | Usage: 2 users + 1 invitation of 5. |
| `agency_tide` Agência Maré (`active` · `essential`) | Caio Luz · `admin` | `mare@example.test` / `Mare-demo-26` | Isolation checks. One service (`Gestão de redes sociais`, R$ 1.800,00 monthly). Lead Bia Souza · Sabor do Cais (`new`, D-2). Customer Empório do Cais (won D-30), with two succeeded runs. |
| `agency_brisa` Agência Brisa (`onboarding` · `trial`, ends D+12) | Ana Brito · `admin` | `brisa@example.test` / `Brisa-demo-26` | Onboarding at step 2: profile and one service saved, WhatsApp disconnected. |
| `agency_farol` Agência Farol (`suspended` · `essential`) | Davi Rocha · `admin` | `farol@example.test` / `Farol-demo-26` | Suspended D-3, reason `Pagamento pendente (simulação).` |

### Horizonte configuration

- **Profile:** website `https://horizonte.example.test`, contact `contato@horizonte.example.test`. **WhatsApp:** connected, `+5500400000100`. **Storage:** connected, root `MarketingFlow/Agência Horizonte`, `simulate_unavailable: false`.
- **Assistant:** `Iara`, tone `friendly`, greeting `Como posso ajudar você hoje?`
- **Commercial agent:** active; fields in order `company` (required), `need`, `service`, `goal` (required), `budget_range` (required), `timing` (optional). `audience` and `links` are disabled. No custom questions. Minimum budget `from_2k_to_5k`, validity 15 days, payment terms `Pagamento mensal via boleto, com vencimento no dia 10.`
- **Support agent:** active; response time `em até 1 dia útil`. FAQ entries, in order: `Horário de atendimento` (`horario`, `funcionam`) → `Nosso atendimento funciona de segunda a sexta, das 9h às 18h.`; `Relatório mensal` (`relatorio`) → `Os relatórios mensais são enviados até o 5º dia útil de cada mês.`; `Segunda via de boleto` (`segunda via`, `boleto`) → `A segunda via pode ser solicitada pelo e-mail financeiro@horizonte.example.test.`; `Aprovação de posts` (`aprovacao de post`, `aprovar post`) → `Os posts são enviados para aprovação com 3 dias úteis de antecedência.`
- **Projects agent:** active, overdue notifications on. **Administrative agent:** active, reminder 3 days.

| Service | Billing · price | Deliverables | Keywords | Task template (days after acceptance) |
| --- | --- | --- | --- | --- |
| `svc_horizon_social` Gestão de redes sociais | Monthly · R$ 2.500,00 | Calendário editorial mensal; 12 posts por mês; Relatório mensal de desempenho | redes sociais, instagram, social media, posts | Reunião de kickoff (2); Calendário editorial (7); Primeiros posts para aprovação (12) |
| `svc_horizon_ads` Tráfego pago | Monthly · R$ 3.000,00 | Planejamento de campanhas; Configuração de anúncios; Relatório quinzenal | anuncios, trafego, midia paga, google ads, meta ads | Reunião de kickoff (2); Configuração de contas e pixels (5); Campanhas no ar (10) |
| `svc_horizon_site` Site institucional | One-time · R$ 8.000,00 | Arquitetura de páginas; Layout responsivo; Publicação | site, pagina, landing page | Reunião de kickoff (2); Wireframes (10); Layout (20); Publicação (35) |
| `svc_horizon_brand` Identidade visual | One-time · R$ 5.500,00 | Logotipo; Paleta e tipografia; Manual da marca | logo, marca, identidade visual, branding | Reunião de kickoff (2); Pesquisa (7); Apresentação de conceitos (15) |

### Horizonte leads, proposals, and customers

| Lead ID · contact / company · phone | Created | Stage · qualification · owner | Proposal (`PROP-` number · service · status and dates) |
| --- | --- | --- | --- |
| `lead_horizon_aroeira` Marta Aroeira / Estúdio Aroeira · `+5500900000101` | D-80 | `won` · qualified · Lia | 0001 · social · accepted D-70 (generated D-76, approved D-73, sent D-72) |
| `lead_horizon_patio` Diego Ramos / Café Pátio · `+5500900000102` | D-55 | `won` · qualified · Lia | 0002 · ads · accepted D-45 (generated D-50, approved D-47, sent D-46) |
| `lead_horizon_freitas` Júlia Freitas / Freitas Pet · `+5500900000103` | D-40 | `lost` (`competitor`) · qualified · Bruno | 0003 · social · declined D-35 (generated D-39, approved and sent D-37) |
| `lead_horizon_valeverde` Helena Prado / Clínica Vale Verde · `+5500900000104` | D-25 | `won` · qualified · Lia | 0004 · site · accepted D-18 (generated D-22, approved D-20, sent D-19) |
| `lead_horizon_nery` Paulo Nery / Nery Advocacia · `+5500900000105` | D-12 | `negotiation` · qualified · Lia | 0005 · brand · `sent` (v1 D-12; v2 by Lia D-11 with 10% discount; approved D-11; sent D-10; valid until D+5; negotiation D-8) |
| `lead_horizon_alves` Renato Alves / Alves Imóveis · `+5500900000106` | D-9 | `qualified` · qualified · Bruno | 0006 · site · `rejected` D-8 (`out_of_scope`) |
| `lead_horizon_linho` Sofia Lima / Ateliê Linho · `+5500900000107` | D-6 | `proposal` · qualified · Lia | 0007 · social · `sent` (generated D-5, approved D-4, sent D-3, valid until D+12) |
| `lead_horizon_mota` Tiago Mota / Mota Engenharia · `+5500900000108` | D-4 | `new` · not_qualified (`up_to_2k`) · — | — |
| `lead_horizon_pedal` Otávio Reis / Pedal Urbano · `+5500900000109` | D-1 | `proposal` · qualified · Bruno | 0008 · ads · `pending_review` v1 (D-1) |
| `lead_horizon_trigo` Carla Dias / Doce Trigo · `+5500900000110` | D0 (−180 min) | `new` · pending · — | — (brief `in_progress`: company and need answered; `service` pending) |

Every lead has one WhatsApp conversation with a transcript consistent with its record. All are in `agent` mode, except Doce Trigo, which is `waiting_human` after `Posso falar com alguém da equipe?` (D0, −170 min). Customers: `cus_horizon_aroeira` Estúdio Aroeira (since D-70), `cus_horizon_patio` Café Pátio (D-45), `cus_horizon_valeverde` Clínica Vale Verde (D-18).

### Horizonte operations

| Area | Seed records |
| --- | --- |
| Support requests | `ATD-0001` Marta · `question` · resolved by the agent (FAQ hours), D-30. `ATD-0002` Diego · `Trocar a foto do post de sexta` · `change` · `in_progress` · Bruno, D-2. `ATD-0003` Helena · `Ajuste no formulário de contato do site` · `issue` · `open` · no assignee, D0 (−60 min). |
| Automation runs | `organize_proposal_documents`: Aroeira D-73, Pátio D-47, Freitas D-37, Vale Verde D-20, Linho D-4 (succeeded, 1 attempt); `run_horizon_nery_docs` D-11 (`failed`, 1 attempt, storage unavailable). `setup_customer_workspace`: Aroeira D-70, Pátio D-45 (succeeded); Vale Verde D-18 (attempt 1 failed, attempt 2 succeeded the same day). Total: 9 runs, 8 succeeded, 1 failed. |
| Documents | Briefing and proposal files for the five succeeded document runs (10, `commercial`), plus the manual `contrato-estudio-aroeira.pdf` (`contracts`, expires D+295). |
| Projects | Estúdio Aroeira (`completed`, 3/3 tasks); Café Pátio (`active`; template tasks done; manual task `Relatório mensal de desempenho` due D+4, Bruno, `todo`); Clínica Vale Verde (`active`; Kickoff done; `Wireframes` due D-8, Bruno, `in_progress`, overdue 8 days; `Layout` due D+2, `todo`; `Publicação` due D+17, `todo`). |
| Financial entries | `Mensalidade — Estúdio Aroeira` receivable R$ 2.500,00 due D+3 `pending`. `Mensalidade — Café Pátio` receivable R$ 3.000,00 due D-5 `pending` (overdue). `Primeira cobrança — Clínica Vale Verde` receivable R$ 8.000,00 due D-8, paid D-7. `Ferramenta de agendamento de posts` payable R$ 290,00 due D+10 `pending`. |
| Notifications | Lia, unread (4): review PROP-0008 (D-1), human requested Doce Trigo (D0), new request ATD-0003 (D0), due soon Aroeira (D0). Bruno, unread (3): human requested Doce Trigo, new request ATD-0003, overdue task Wireframes (D-7). All other seeded notifications are read. |

### Expected Horizonte dashboard at D0

| Period | New leads (prev.) | Pending review | Sent (prev.) | Accepted (prev.) | Customers | Runs (prev.) · detail | Waiting human | Open requests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `today` | 1 (1) | 1 | 0 (0) | 0 (0) | 3 | 0 (0) | 1 | 2 |
| `7d` | 4 (2) | 1 | 1 (1) | 0 (0) | 3 | 1 (1) · 1/1 | 1 | 2 |
| `30d` | 7 (2) | 1 | 3 (2) | 1 (1) | 3 | 4 (3) · 3/4 | 1 | 2 |
| `90d` | 10 (0) | 1 | 6 (0) | 3 (0) | 3 | 9 (0) · 8/9 | 1 | 2 |

Previous `today` is D-1 (Pedal Urbano). Funnel: Novo 2 · Qualificado 1 · Proposta 2 · Negociação 1 · Ganho 3 · Perdido 1. Runs by status for 30 days: 3 succeeded and 1 failed. Pending items, oldest first: Nery run failure, PROP-0008, Doce Trigo, ATD-0003.

## Simulation scenarios

Scenarios send scripted contact messages through API-035 using the same engine as free typing. A scenario answers whichever question is pending, by field key, so it works with any field order. Custom questions get `Prefiro detalhar em uma reunião.`, and optional fields it does not define get `pular`. A scenario that depends on Horizonte records is `unavailable` in other workspaces with `Disponível apenas na Agência Horizonte de demonstração.` Each scenario runs once per dataset; restore the demo to repeat it.

| ID · key | Contact | Script | Expected result |
| --- | --- | --- | --- |
| SIM-01 · `commercial_full` | New: Nina Costa, `+5500900000201` | Need `Olá! Quero divulgar a nova linha de cosméticos da Flor de Sal.`; company `Flor de Sal`; service `Tráfego pago`; goal `Aumentar as vendas da loja virtual.`; budget `R$ 2.000 a R$ 5.000`; timing `Para o próximo mês.` | Lead (new, then proposal stage), complete qualified brief, proposal v1 for Tráfego pago at R$ 3.000,00/month, `pending_review`, review notification to Lia. Six steps with the Horizonte configuration. |
| SIM-02 · `support_faq` | Existing customer Marta Aroeira | `Qual é o horário de atendimento de vocês?` | FAQ answer; next protocol created as `Resolvida pelo agente`; no lead. |
| SIM-03 · `support_request` | Existing customer Diego Ramos | 1: `Preciso alterar o texto do post de sexta-feira.` 2: `Qual o andamento da minha solicitação?` | 1: next protocol, `change`, `open`, notification to all. 2: a list including ATD-0002 (Em andamento) and the new protocol (Aberta). |
| SIM-04 · `human_handoff` | New: Gustavo Lins, `+5500900000204` | `Quero falar com uma pessoa, por favor.` | Greeting, then handoff; `waiting_human`; notification to all; no lead. |
| SIM-05 · `not_qualified` | New: Lara Mendes, `+5500900000205` | Need `Gostaria de um orçamento para gestão de redes sociais.` (prefills the service); company `Papelaria Lume`; goal `Ter mais presença no Instagram.`; budget `Até R$ 2.000`; timing `pular` | Lead `new` with qualification `not_qualified`, complete brief, no proposal. Five steps. |
| SIM-06 · `proposal_acceptance` | Existing lead Sofia Lima (PROP-0007 `sent`) | `Aceito a proposta! Podemos começar.` | PROP-0007 accepted; lead won; customer Ateliê Linho; customer workspace run; project with 3 social tasks; receivable `Primeira cobrança — Ateliê Linho` R$ 2.500,00 due D+10. Unavailable unless PROP-0007 is `sent`. |
| SIM-07 · storage failure | — | Turn on `Simular indisponibilidade` in `Integrações`, then approve a proposal or accept one. | The run fails at `Acessar armazenamento`. Turn the switch off and retry to succeed. |
| SIM-08 · empty workspace | — | Register a new agency and complete onboarding. | Zero KPIs, empty lists, empty-chart messages; only new-contact scenarios available. |
| SIM-09 · roles and isolation | — | Sign in as Bruno, then Caio, then Rafael. | Member restrictions, Maré-only data, and the platform area respectively. |
| SIM-10 · suspension and limits | — | As Rafael, switch Horizonte to `trial`; suspend and reactivate Maré. | Horizonte shows usage over its limits (3 users and invitations of 2; 8 conversations of 5) and blocks new invitations; Maré users cannot sign in while suspended. |
| SIM-11 · request faults (test only) | — | A test-only override returns `503 TEMPORARY_UNAVAILABLE` once for a request, or drops the response after commit. | Reads show retry without false data; writes recover through idempotency without duplicates. No user-facing switch. |

With the Horizonte seed at D0, the conversations counted toward usage are Pátio, Vale Verde, Nery, Alves, Linho, Mota, Pedal, and Doce Trigo, for a total of 8.

## Simulation and persistence

- **Store.** One dataset in the browser's local storage, behind the mock layer and shared by all tabs. Sessions are keys in the same store, and the active key is held by the app per browser. Reloading or opening another tab keeps the session. Passwords are kept only as internal fictional verifiers and never returned.
- **Reset (API-007).** Rebuilds the seed for the current D0, invalidates every session, and clears cached views.
- **Timing.** The assistant replies within the same request; the UI shows a typing indicator for at least 600 ms. An adjustment request becomes ready 2 seconds after it is accepted. Runs spend 2 seconds in `queued` and 2 in `running`. Due transitions are applied before any request is handled, so a reload never duplicates or loses them. Detail pages poll every second while a run is `queued` or `running` or a proposal is `adjusting`.
- **Time-based rules.** Before handling a request, the mock also applies, idempotently, proposal expirations (`valid_until` before today), task-overdue notifications, and financial reminders and overdue notifications. Each produces a single notification per record and type.
- **Idempotency.** Simulator and team messages are deduplicated by `client_message_id`. Scenarios are deduplicated by `expected_step`, and decisions are state-based (BR-013, BR-014, BR-018). A response lost after commit is recovered by re-reading or by repeating the same request.
- **Tests** may fix the browser clock to keep D0 stable. Test-only fault overrides (SIM-11) are not exposed in the UI.

## Traceability

| Area | Endpoints | Routes | Requirements and rules |
| --- | --- | --- | --- |
| Access and demo | API-001–API-007 | `/login`, `/register`, `/invitations/:token`, shell | FR-001, FR-002, FR-004, FR-039; BR-001, BR-004, BR-005, BR-026 |
| Settings and onboarding | API-008–API-026 | `/onboarding`, `/settings/*` | FR-003–FR-009; BR-002–BR-004, BR-006, BR-010, BR-025 |
| Dashboard | API-027 | `/dashboard` | FR-032; BR-021 |
| Conversations and simulator | API-028–API-035 | `/conversations`, `/conversations/:id`, `/simulator` | FR-010–FR-012, FR-014–FR-018, FR-022, FR-027, FR-033; BR-006–BR-012, BR-016, BR-022 |
| CRM | API-036–API-046 | `/crm/*` | FR-016–FR-022; BR-009–BR-012, BR-017 |
| Proposals | API-047–API-054 | `/proposals`, `/proposals/:id` | FR-022–FR-027; BR-012–BR-016 |
| Support | API-055–API-057 | `/support-requests`, `/support-requests/:id` | FR-012, FR-013; BR-022 |
| Automations | API-058–API-063 | `/automations/*` | FR-028–FR-030; BR-018, BR-019 |
| Notifications | API-064–API-067 | Bell, `/notifications` | FR-031; BR-020 |
| Projects | API-068–API-071 | `/projects`, `/projects/:id` | FR-034; BR-023 |
| Administrative | API-072–API-077 | `/administrative/*` | FR-035, FR-036; BR-024 |
| Platform | API-078–API-084 | `/platform/*` | FR-037, FR-038; BR-005, BR-025 |

## Bundled demo contracts

This reference describes the existing template, not product operations. See the [existing OpenSpec specification](../openspec/specs/prototype-api/spec.md) for the shared API standards and the directory demo. Product implementation replaces these endpoints. The product's `POST /api/auth/login` (API-002) supersedes the template's sign-in contract.

### Users demo

`User` contains `id`, `name`, `email`, `status` (`active` or `inactive`), and `created_at`. The demo starts with 36 deterministic synthetic users. Mutations live in memory until reload.

| Method and path | Request | Success | Expected errors |
| --- | --- | --- | --- |
| `GET /api/users` | `search`, `status`, and shared list parameters | `200` paginated `User` records | `400 INVALID_INPUT` |
| `POST /api/users` | JSON with `name`, `email`, and `status` | `201` created `User` | `400 INVALID_INPUT`, `409 EMAIL_ALREADY_EXISTS` |
| `PATCH /api/users/{id}` | JSON with at least one of `name`, `email`, or `status` | `200` updated `User` | `400 INVALID_INPUT`, `404 USER_NOT_FOUND`, `409 EMAIL_ALREADY_EXISTS` |
| `DELETE /api/users/{id}` | No request body | `204` no body | `404 USER_NOT_FOUND` |

### Sign-in demo

The bundled `POST /api/auth/login` accepts `email` and `password` and returns `200` with `{ user: { id, name, email } }` for the template account. It returns `400 INVALID_INPUT` for invalid input or `401 INVALID_CREDENTIALS` for incorrect credentials.
