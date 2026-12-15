# MarketingFlow AI navigation and journeys

This is the target product prototype, based on the [PRD](prd.md). The [bundled demo](references/README.md#bundled-demo) is the repository's current runnable baseline.

## Access and information architecture

- **Visitor:** Can register an agency, sign in with fictional credentials, or follow the recovery link on an unknown route. Opening a protected route redirects to `/login`; successful sign-in goes to `/dashboard`.
- **Agency account:** Can read and act on its agency's records, including approving a proposal and retrying an automation. The workspace name identifies the active agency. To view a different agency, sign out and enter the other fictional account. There is no separate reviewer in this simulation.
- **External contact:** Appears in the simulated WhatsApp transcript. Scenario controls play their messages from the agency's conversation view; the contact does not navigate the product.
- **Private navigation:** `Painel`, `Conversas`, `CRM`, `Automações`, `Notificações`, plus `Sair`. Conversation and automation details keep their parent item selected. Notifications open their corresponding record. Dialogs stay on the current route.

## Route catalog

| Type and route | Screen or destination | Entry, information, and actions | Requirements |
| --- | --- | --- | --- |
| Entry `/` | Session-aware start | Redirect to `/login` for visitors or `/dashboard` for a signed-in account. | FR-002 |
| Public `/login` | `Entrar` | Start, sign-out, or protected redirect. Enter demo credentials; secondary action opens `/register`. If signed in, redirect to `/dashboard`. | FR-002 |
| Public `/register` | `Cadastrar agência` | From `Entrar` or direct link. Submit agency and responsible account details; secondary action returns to `/login`. Success opens `/dashboard`; signed-in users are redirected there. | FR-001, FR-002 |
| Private `/dashboard` | `Painel` | From successful access or navigation. Show current agency counts and recent activity. Open CRM leads or clients, automation history, and notifications; open recent notification targets directly. | FR-009, FR-010 |
| Private `/conversations` | `Conversas` | From navigation or conversation detail. Search fictional contact names or filter by purpose. Open a transcript or use `Simular conversa` to choose a scenario and open its detail. | FR-003, FR-004, FR-011 |
| Private `/conversations/:conversationId` | `Detalhe da conversa` | From the list, a CRM lead, a related automation, or a notification. Show transcript, support or qualification state, and any brief and proposal. Advance a scripted conversation, review/approve its proposal, or follow the automation link where available. Back link: `/conversations`. | FR-003–FR-008, FR-011 |
| Private `/crm` with optional `?kind=lead` or `?kind=customer` | `CRM` | From navigation or either CRM count on the dashboard. Default view is `Leads`; switch to `Clientes`, search by name, or open a lead's most recent linked conversation. Client records are read-only. | FR-004, FR-009 |
| Private `/automations` | `Automações` | From navigation, dashboard, or automation detail. View run history, filter by result, and open a run. | FR-008, FR-009, FR-011 |
| Private `/automations/:automationId` | `Detalhe da automação` | From the list, proposal, or result notification. Inspect current status, attempts, and output or failure. Retry after failure, follow the associated proposal, or return to `/automations`. | FR-007, FR-008, FR-011 |
| Private `/notifications` | `Notificações` | From navigation or dashboard. Read chronological review and automation events. Open the related proposal or automation attempt history. | FR-007, FR-010 |
| Fallback `*` | `Página não encontrada` | Unknown path or unavailable record. Offer `Voltar ao início` for unknown paths and a link to the parent list for an unavailable detail. | FR-002, FR-011 |

Route parameters are opaque record IDs. The proposal review link is `/conversations/:conversationId#proposal`; focus the proposal heading after data loads when reached through this link. If the conversation exists but has no proposal, keep the transcript accessible and state that the proposal is unavailable. For authenticated users, unknown or out-of-agency record IDs use the same unavailable state. There is no product route at `/users`.

Use the browser's normal back history and explicit parent links; the selected CRM kind is part of the URL. Search, filters, and page selection are local list state and reset on re-entry. An unrecognized CRM kind in the page URL falls back to the default lead view. Pending submissions keep the current route until success; cancelling a dialog restores the initiating control. A forced sign-in on session expiry and `Sair` both clear the active workspace view. Same-tab refresh reloads the route from the preserved [demo state](mock-contracts.md#simulation-and-persistence).

## Priority journeys

All journeys below are Must Have. Review them in order of dependency: access, commercial intake, review and automation, then the independent support and monitoring paths. For exact screen states, see the [screen specifications](screen-specifications.md).

### J-01 — Access the agency workspace

**Actor and goal:** Agency responsible account; open a workspace scoped to the agency. **Entry and preconditions:** Visitor at `/register` or `/login`, with fictional values or an existing demo account. **Related:** FR-001, FR-002, BR-001.

1. Register an agency and its responsible account, or submit credentials for an existing agency. A valid registration creates the account and opens its session.
2. Land in `/dashboard`. A newly registered agency starts empty. A sample agency shows whichever fictional records or prior tab activity belong to it.
3. Use `Sair` to return to `/login`. The workspace state remains in the tab for subsequent entry with that account.

**Alternate or exceptional:** Show field errors or duplicate email without losing inputs; retry invalid credentials or a communication failure. Direct protected entry without a session opens sign-in. From an authenticated workspace, another agency's record link is unavailable. **Exit/postcondition:** Scoped session at the dashboard, or signed-out state at sign-in.

### J-02 — Qualify a contact and collect a brief

**Actor and goal:** Agency account observing a simulated external contact; see a commercial opportunity recorded and prepared for review. **Entry and preconditions:** Signed in, start `Captação comercial` from `/conversations`. **Related:** FR-003–FR-006, FR-010, FR-011, BR-002, BR-003, BR-007.

1. Open a new scripted WhatsApp transcript. The contact is identified and the chatbot asks about the need. Until the need is known, there is no lead, brief, or proposal for this conversation.
2. Advance the script so the contact states the need. The agent qualifies the contact, registers or reuses the lead in the CRM, and records a partial brief. The CRM links to the conversation and the transcript shows the remaining information to collect.
3. Advance once more to supply the service and goal. The brief becomes complete, a preliminary proposal appears, and `Notificações` receives a review event.

**Alternate or exceptional:** Pause on a partial brief and return from conversation history or CRM; no proposal is available yet. A second commercial conversation for the same fictional number reuses its lead. On failure, stay at the last confirmed step and offer retry. **Exit/postcondition:** A CRM lead is linked; a completed brief and a proposal awaiting internal approval are available on the conversation detail, ready for J-03.

### J-03 — Review the proposal and follow folder automation

**Actor and goal:** Agency account; control approval and verify the outcome of document organization. **Entry and preconditions:** A completed commercial conversation with a proposal. Open it from the conversation detail or the review notification. **Related:** FR-006–FR-008, FR-010, FR-011, BR-003–BR-005, BR-007.

1. Read the proposal and choose `Aprovar proposta`. Confirm that approval is internal and starts the simulated folder automation.
2. After confirmation, display the approved state and a link to the run. Open it to see the queued attempt followed by completion and the simulated folder with the two organized document names.
3. A result notification links to the run. Both attempt and outcome remain visible from the automation history.

**Alternate or exceptional:** Cancel to leave the proposal pending with no run. Retrying approval after uncertain feedback returns the existing result without duplication. Use `Captação com falha na automação` to see the first attempt fail. Open the run directly or from its failure notification, choose `Tentar novamente`, and observe a second attempt on the same run; the first remains in history. **Exit/postcondition:** Approval stays recorded and the run reflects the latest result. No proposal is sent or files created outside the prototype.

### J-04 — Follow a support request

**Actor and goal:** Agency account observing a simulated client; verify that the chatbot recognizes and answers a straightforward support question. **Entry and preconditions:** Signed in, select `Solicitação de atendimento` from `/conversations`. **Related:** FR-003, FR-011, BR-002.

1. Read the request, acknowledgement, and `Aguardando resposta` status. Advance the scenario to receive the scripted answer and `Respondida` status.
2. Find the conversation again in the list or by opening its detail. Both states can be observed independently by pausing between steps.

**Alternate or exceptional:** On failure, the last confirmed exchange stays visible with retry. No lead, brief, proposal, or RPA run is generated. **Exit/postcondition:** Answer and status are available in history; the commercial records are unchanged.

### J-05 — Monitor the workspace and investigate an event

**Actor and goal:** Agency account; check the current counts and reach supporting records. **Entry and preconditions:** Signed in at `/dashboard`, before or after a scenario. **Related:** FR-004, FR-009–FR-011, BR-001, BR-006, BR-007.

1. Open the lead or client list from its dashboard entry. Search the current view and follow a lead to its conversation. Open `Automações` to inspect processes and attempts.
2. Open `Notificações` or choose a recent dashboard event. A review event opens the proposal; a result event opens the automation history, even if a later retry changed the current status.

**Alternate or exceptional:** A new workspace shows zeros and no activity; a filtered empty view suggests clearing the filter. Request failure offers retry without presenting false zero counts. Missing detail returns to the appropriate list using the recovery link. **Exit/postcondition:** The linked record is inspectable without changing business state.

```mermaid
flowchart LR
    entry[Register or sign in] --> dash[Workspace dashboard]
    dash --> conversations[Conversation history]
    conversations --> commercial[Commercial simulation]
    conversations --> support[Support simulation]
    commercial --> qualified{Contact and need known?}
    qualified -- No --> commercial
    qualified -- Yes --> crm[Lead in CRM]
    qualified -- Yes --> brief[Collect remaining brief fields]
    brief --> proposal[Preliminary proposal]
    proposal --> approval{Confirmed internally?}
    approval -- No --> proposal
    approval -- Yes --> run[Simulated folder automation]
    run -- Failed --> retry[Retry the same run]
    retry --> run
    run -- Completed --> history[Automation history]
    proposal --> notifications[In-app notifications]
    run --> notifications
    support --> conversations
```
