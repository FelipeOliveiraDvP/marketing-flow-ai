# MarketingFlow AI screen specifications

These specifications describe the target prototype. Use the [route catalog](navigation-flow.md#route-catalog) for access and entry points, the [mock contracts](mock-contracts.md) for data and states, and the [design system](design-system.md) for shared presentation.

## Shared states and interaction

- Label the workspace and scenario controls `Demonstração`; public forms request only fictional data. Keep a visible page heading and agency name in the private area.
- Announce initial loading. Distinguish an empty dataset, no search/filter results, an unavailable record, and a request failure. Retry failed reads; show last confirmed values with a warning if an existing view fails to refresh. Never substitute empty data or zero metrics for a failure.
- Label fields and required inputs; display field errors by the input, with global errors in the action context. Retain input on validation or request errors. Prevent repeated submissions while pending and announce successes and failures. Reconcile the current resource before asking for another decision if a write may already have succeeded.
- Put focus in the public form or destination heading on entry. Confirmation dialogs focus `Cancelar` initially, support Escape to cancel, and return focus to the initiating control when cancelled. Give statuses visible text and an accessible name; keep list actions reachable on narrow screens and by keyboard.

## Agency registration (`/register`) and sign-in (`/login`)

**FR-001, FR-002 · API-01, API-02.** `Cadastrar agência` requests `Nome da agência`, `Nome da pessoa responsável`, `E-mail`, and `Senha de demonstração`, all required. `Entrar` requests `E-mail` and `Senha de demonstração`; the form can offer labelled sample credentials for the two agencies. An existing account can use the link to sign in from registration, and a visitor can open registration from sign-in.

Show inline formatting or duplicate-email feedback on registration, and a retriable global error for incorrect credentials. On success, open the workspace name and welcome state on `Painel`. A signed-in account accessing either public form is redirected to the dashboard. See [field constraints](mock-contracts.md#agency-access) for validation.

## Dashboard (`/dashboard`)

**FR-009, FR-010 · API-03.** Show `Leads`, `Clientes`, `Automações` and `Propostas aguardando aprovação`, plus `Atividade recente` (up to five review or run outcome notifications, latest first). Link leads and clients to their CRM view, automations to their list, and activity to its target; link to the full notification list. The pending proposal number is a count, with review entry supplied by the notifications.

Show zero for valid empty counts, including in a newly registered workspace, and text when there is no activity. A sample agency can have clients with no commercial activity yet. Refresh affected counts and activity after a successful change or on return from a related route. There is no period selector, export, or analytical chart in this scope.

## Conversations (`/conversations`)

**FR-003, FR-004, FR-011 · API-04, API-05.** List contact, purpose (`Comercial` or `Atendimento`), current stage, and latest activity. Provide name search, purpose filter, pagination, and an action to read a transcript. Show `Simular conversa` with a scenario selector: `Captação comercial`, `Solicitação de atendimento`, or `Captação com falha na automação`.

The selection dialog accepts one scenario; submission opens the new or existing conversation. Cancelling leaves the list unchanged. Reopening an existing scenario continues from its current step. On an empty list keep the simulation entry available; on no results offer `Limpar filtros`. Retain the selected scenario on transient failure.

## Conversation detail (`/conversations/:conversationId`)

**FR-003–FR-008, FR-011 · API-06, API-07, API-09.** Show the fictional contact, `WhatsApp simulado` channel, purpose, and ordered transcript, identifying contact and chatbot messages separately. `Simular próxima mensagem` advances the scenario until the last step; the completed transcript is read-only apart from an eligible approval action and links.

| State | Information and actions |
| --- | --- |
| Commercial, awaiting context | Show `Aguardando informações`. Explain that the lead and briefing appear after collecting the commercial need. |
| Commercial, qualified with partial brief | Show `Lead qualificado` and the captured need. Mark missing service and goal as `Aguardando informação`. The proposal area explains why it is not yet available. |
| Commercial, complete brief and proposal | Show the brief and the generated draft (scope, deliverables, and `Condições comerciais a definir`). The draft starts `Aguardando aprovação`; `Aprovar proposta` opens a confirmation explaining that it releases the simulated folder automation. |
| Approved | Show `Aprovada`, approving account and timestamp, and `Ver automação`. Approval is no longer actionable. Cancellation or an unsuccessful uncommitted request leaves the original proposal pending. |
| Support | Show `Aguardando resposta` after acknowledgement, then `Respondida` with the answer. There are no commercial sections. |

On advance or approval errors, keep the transcript and last confirmed stage, show a retry or refreshed state as appropriate, and never present a proposal or run that was not committed. A missing or foreign ID leads back to `Conversas`. A `#proposal` link opens the proposal section within this same page.

## CRM (`/crm`)

**FR-004, FR-009 · API-08.** Switch between `Leads` and `Clientes`, with the current view reflected in the URL. Display the results and matching count; provide search by name and pagination. Show the lead's fictional name, masked WhatsApp number (last four digits visible), capture date, and `Ver conversa`. Show the client's name and registration date as read-only data. A lead points to the most recently active linked conversation.

Show a specific empty message for each view. If a name matches nothing, clear the search in the current view. Changing view or search returns to the first page. There are no add, edit, delete, or conversion controls in this scope.

## Automation history (`/automations`)

**FR-008, FR-009, FR-011 · API-10.** List runs with process name `Organização de documentos`, current status, most recent update, and attempt count. Filter by current status, paginate, or open the run. Before any approval, explain what creates a run; for an empty filter, offer `Limpar filtro`. Use `Na fila`, `Concluída`, and `Falhou` consistently in history and details.

## Automation detail (`/automations/:automationId`)

**FR-007, FR-008, FR-011 · API-11, API-12.** Show current status, associated proposal link, and ordered attempt history with timestamps and results. A queued attempt displays `Na fila` with no retry available. A completed run shows the labelled simulated folder path and document names as text. A failure shows a reason and offers `Tentar novamente`.

Retry keeps the same run and adds a queued attempt. Pending submission disables the action; on success reflect the latest state. Preserve the earlier failure and its reason even after successful retry. If the run changes before retry is accepted, show its current state. An unavailable ID offers `Voltar para automações`.

## Notifications (`/notifications`)

**FR-007, FR-010 · API-13.** Display chronological in-app events, newest first, with timestamp, context and action: `Revisar proposta` for a review event and `Ver automação` for an automation outcome. The review link opens the current proposal even if already approved; outcome links open the run, including its previous attempts. Show `Nenhuma notificação ainda` when the list is empty; provide pagination when needed.

## Recovery screens

**FR-002, FR-011.** An unrecognized path shows `Página não encontrada` and `Voltar ao início`. A nonexistent or out-of-agency detail shows `Registro indisponível` and a parent-list action. For an invalid demo session, clear active workspace data from view and redirect to `Entrar`; keep a separate retry state for communication failures.
