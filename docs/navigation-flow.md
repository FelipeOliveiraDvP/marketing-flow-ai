# MarketingFlow AI navigation and journeys

This document defines how each profile moves through the prototype. Requirements (`FR`), rules (`BR`), and assumptions (`AS`) are defined in the [PRD](prd.md). Data and operations are in the [mock contracts](mock-contracts.md), detailed page states are in the [screen specifications](screen-specifications.md), and verification is in the [acceptance criteria](acceptance-criteria.md). User-facing labels are quoted in Brazilian Portuguese.

## Profiles and access

| Profile | Home after sign-in | Accessible areas | Restricted behavior |
| --- | --- | --- | --- |
| Visitor (no session) | — | `/login`, `/register`, `/invitations/:token` | Any other route redirects to `/login?redirect=<requested path>`. |
| Agency administrator | `/dashboard`, or `/onboarding` while onboarding is incomplete | All agency routes, including `Configurações` and `Administrativo` | `/platform/*` shows `Acesso restrito`. |
| Agency member | `/dashboard` | Agency routes except `Configurações` and `Administrativo` | Admin-only routes show `Acesso restrito`. Proposal decision controls are replaced by a read-only notice. |
| Platform administrator | `/platform` | `/platform/*` | Agency routes redirect to `/platform`. |

Access rules:

- Sign-in returns to a valid `redirect` path when the profile may open it; otherwise it goes to the profile's home. Signed-in users opening `/login` or `/register` go to their home.
- While onboarding is incomplete, an agency administrator opening any agency route is redirected to `/onboarding`. Members of that agency see the dashboard with the notice `A configuração da agência ainda não foi concluída.` After completion, `/onboarding` redirects to `/dashboard`.
- If a request returns `401 INVALID_SESSION`, `403 ACCOUNT_DEACTIVATED`, or `403 AGENCY_SUSPENDED` (for example, after a demo reset, deactivation, or suspension), the app clears the session and cached data and opens `/login` with the corresponding message (BR-005, BR-026).
- Record IDs are opaque. An unknown ID and an ID belonging to another agency both show `Registro indisponível` with a link to the parent list (BR-001).
- Permissions follow the matrix in BR-002. A control the user cannot use is hidden or replaced with an explanatory notice, never left without effect (NFR-006).

## Information architecture

**Agency shell.** The header shows the product name, the agency name, a `Demonstração` badge, a notification bell with the unread count, and the user menu (name, role, `Restaurar demonstração`, `Sair`). The sidebar contains:

1. `Painel`
2. `Conversas`, with a badge for conversations awaiting a human
3. `Simulador`
4. `CRM` → `Leads`, `Clientes`
5. `Propostas`, with a badge for proposals awaiting review (administrators only)
6. `Solicitações`, with a badge for open requests
7. `Automações` → `Catálogo`, `Execuções`
8. `Projetos` (Should)
9. `Administrativo` → `Documentos`, `Financeiro` (administrators only, Should)
10. `Configurações` → `Agência`, `Equipe`, `Agentes`, `Integrações`, `Plano` (administrators only)

**Platform shell.** The header reads `MarketingFlow AI · Plataforma` and has the user menu. The sidebar contains `Visão geral`, `Agências`, and `Planos`.

```mermaid
flowchart TB
    public[Public: login, register, invitation] --> home{Profile}
    home -- Admin, onboarding incomplete --> onboarding[Onboarding]
    onboarding --> dashboard
    home -- Agency user --> dashboard[Painel]
    home -- Platform admin --> platform[Plataforma]
    dashboard --> conversations[Conversas] --> conversation[Conversa]
    dashboard --> simulator[Simulador]
    dashboard --> leads[CRM Leads] --> lead[Lead]
    dashboard --> customers[CRM Clientes] --> customer[Cliente]
    dashboard --> proposals[Propostas] --> proposal[Proposta]
    dashboard --> requests[Solicitações] --> request[Solicitação]
    dashboard --> catalog[Automações] --> automation[Automação]
    dashboard --> runs[Execuções] --> run[Execução]
    dashboard --> projects[Projetos] --> project[Projeto]
    dashboard --> administrative[Documentos and Financeiro]
    dashboard --> notifications[Notificações]
    dashboard --> settings[Configurações]
    platform --> agencies[Agências] --> agency[Agência]
    platform --> plans[Planos]
```

## Page and route catalog

Each row lists the page's purpose, access, main information and actions, navigation, and requirements. Detailed states are in the [screen specifications](screen-specifications.md). Unless noted, list search, filters, and page selection are local state that resets on re-entry. A view selector that changes what a link should reopen (CRM view, version, scenario) is kept in the URL.

### Public and onboarding

| Route · page | Purpose and access | Information and actions | Entry → exits | Requirements |
| --- | --- | --- | --- | --- |
| `/` | Session-aware entry. Anyone. | Redirect only. | Direct → `/login` or the profile's home. | FR-002 |
| `/login` · `Entrar` | Sign in. Visitors. | E-mail and password. Fixture credentials are listed in a collapsible `Contas de demonstração` panel. `Criar conta da agência`. `Restaurar demonstração` (with confirmation). | Entry, sign-out, guard redirect → home or `redirect`; `/register`. | FR-002, FR-039 |
| `/register` · `Cadastrar agência` | Create an agency and its administrator. Visitors. | Agency name, responsible person's name, e-mail, demo password. `Já tenho conta`. | `/login` → `/onboarding` on success; `/login`. | FR-001 |
| `/invitations/:token` · `Aceitar convite` | Join an agency team. Visitors. A signed-in user sees `Saia para aceitar este convite` with `Sair`. | Agency name, role, invited e-mail (read-only), name and password fields. Expired, cancelled, or used tokens show `Convite indisponível`. | Copied invitation link → `/dashboard` on success; `/login`. | FR-004 |
| `/onboarding` · `Configuração inicial` | Guided setup. Administrator of an agency whose onboarding is incomplete. | Five-step stepper: `Agência e serviços`, `WhatsApp`, `Assistente e agentes`, `Documentos`, `Equipe`. Steps 3–5 offer `Pular etapa`; `Concluir configuração` is enabled when BR-003 is met. Progress is saved after each step. | After registration or sign-in → `/dashboard`. | FR-003, FR-007–FR-009, FR-004 |

### Agency workspace

| Route · page | Purpose and access | Information and actions | Entry → exits | Requirements |
| --- | --- | --- | --- | --- |
| `/dashboard` · `Painel` | Operational overview. Agency users. | Period selector (`Hoje`, `7 dias`, `30 dias`, `90 dias`; default 30 days), eight KPIs with comparison, pipeline funnel, leads over time, runs by result, `Pendências`, `Atividade recente`. | Home, sidebar → each KPI, pending item, and activity row opens its list or record. | FR-032, FR-031 |
| `/conversations` · `Conversas` | Find and triage WhatsApp conversations. Agency users. | Contact, masked phone, last message, topic, mode, assignee, updated time. Search by name or phone; filter by mode, topic, and `Atribuídas a mim`. `Abrir no simulador`. | Sidebar, dashboard → `/conversations/:id`, `/simulator`. | FR-015, FR-014 |
| `/conversations/:conversationId` · `Conversa` | Read the full thread and act as a human agent. Agency users. | Transcript (contact, assistant, team, and system messages; attachments), mode banner, side panel with linked lead or customer, brief progress, open proposal, support requests. `Assumir conversa`, `Responder`, `Devolver ao agente`, `Abrir no simulador`. | List, lead, customer, request, notification, dashboard → linked records; back to `/conversations`. | FR-014, FR-015, FR-017, FR-033 |
| `/simulator` · `Simulador do WhatsApp` | Play the external contact. Agency users. Optional `?conversation=<id>` preselects the contact; `?scenario=<key>` preselects a scenario. | Contact picker (existing or `Novo contato` with name and phone), phone-style thread from the contact's perspective, message composer, scenario panel with `Enviar próxima mensagem` and progress. A results strip links to records created or changed by the last message. | Sidebar, conversation → `Ver no painel` (conversation), created lead, request, or proposal. | FR-010, FR-011, FR-012, FR-016, FR-027 |
| `/crm` | Redirect to `/crm/leads`. | — | — | FR-019 |
| `/crm/leads` · `Leads` | Manage the pipeline. Agency users. `?view=board` (default) or `?view=list`. | Board columns per stage with counts. List with name, company, stage, qualification, owner, source, and created date. Search; filter by owner and qualification. `Novo lead`. Each card has `Mover para…` (keyboard-accessible alternative to dragging). | Sidebar, dashboard funnel → `/crm/leads/:id`. | FR-019 |
| `/crm/leads/:leadId` · `Lead` | Work one opportunity. Agency users. | Contact and company data, stage, qualification, owner, source, linked customer. Tabs: `Briefing`, `Propostas`, `Documentos`, `Linha do tempo`. `Editar`, `Mover etapa`, `Marcar como perdido`, `Reabrir`, `Qualificar manualmente`, `Editar briefing`, `Gerar proposta`, `Ver conversa`. | Leads, conversation, proposal, notification → proposal, conversation, customer, documents. | FR-016–FR-020, FR-022, FR-033 |
| `/crm/customers` · `Clientes` | Find customers. Agency users. | Name, main contact, origin, customer since, open requests, active projects. Search. | Sidebar, dashboard → customer detail. | FR-021 |
| `/crm/customers/:customerId` · `Cliente` | Customer overview. Agency users. | Contact data, origin lead, tabs `Propostas`, `Solicitações`, `Projetos`, `Documentos`. `Ver conversa`. | Customers, lead, project → linked records. | FR-021 |
| `/proposals` · `Propostas` | Find proposals. Agency users. | Title, lead or company, version, status, totals, updated time, valid until. Search; filter by status. | Sidebar, dashboard → proposal detail. | FR-023 |
| `/proposals/:proposalId` · `Proposta` | Review and decide. Agency users; decisions are for administrators. `?version=<n>` shows an older version read-only. | Header with status, version, and lead. Content: title, scope summary, items, monthly and one-time totals, deliverables, validity, payment terms, notes. Side: brief summary, version list, decision history. Admin actions per status: `Editar`, `Pedir ajustes ao agente`, `Aprovar`, `Rejeitar`, `Enviar ao cliente`, `Registrar resposta`, `Criar nova versão`. Approved runs show `Ver automação`. | List, lead, conversation, notification, dashboard → lead, conversation, run. | FR-022–FR-027, FR-033 |
| `/support-requests` · `Solicitações` | Triage support requests. Agency users. | Protocol, contact or customer, subject, category, status, assignee, opened time. Search; filter by status, category, and `Atribuídas a mim`. | Sidebar, dashboard → request detail. | FR-013 |
| `/support-requests/:requestId` · `Solicitação` | Follow one request. Agency users. | Protocol, description, category, status, assignee, resolution note, status history. `Iniciar atendimento`, `Concluir` (requires a note), `Reabrir`, `Alterar responsável`, `Ver conversa`. | List, conversation, customer, notification → conversation, customer. | FR-012, FR-013 |
| `/automations` · `Automações` | Automation catalog. Agency users; changes are for administrators. | Card per automation: name, description, trigger, status, last run, success count. Admin toggle `Ativa`. | Sidebar → automation detail, runs. | FR-028 |
| `/automations/:automationId` · `Automação` | Understand and configure one automation. Agency users; editing is for administrators. | Trigger, ordered actions, folder pattern with preview, active toggle, recent runs. `Salvar` (admin). | Catalog → run detail; `/automations/runs?automation=<id>`. | FR-028 |
| `/automations/runs` · `Execuções` | Run history. Agency users. `?automation=<id>` and `?status=<status>` are kept in the URL so dashboard links reopen the same view. | Automation, origin record, status, attempts, started, updated. Filter by automation and status. | Sidebar, dashboard, catalog → run detail. | FR-030 |
| `/automations/runs/:runId` · `Execução` | Inspect and recover a run. Agency users. | Status, automation, origin record link, attempts (oldest first) with steps, timestamps, failure reason, output folder and files. `Tentar novamente` when the latest attempt failed. | List, notification, proposal, dashboard → origin record, documents. | FR-029, FR-030 |
| `/projects` · `Projetos` (Should) | Follow delivery work. Agency users. | Customer, service, status, progress (done/total tasks), overdue count, next deadline. Filter by status. | Sidebar, customer → project detail. | FR-034 |
| `/projects/:projectId` · `Projeto` (Should) | Manage tasks. Agency users. | Task list: title, assignee, deadline, status, overdue marker. `Nova tarefa`, inline status, assignee, and deadline edits. | Projects, customer, notification → customer, proposal. | FR-034 |
| `/administrative` | Redirect to `/administrative/documents`. | — | — | FR-035 |
| `/administrative/documents` · `Documentos` (Should) | Document repository. Administrators. | Name, category, customer or lead, origin (automation or manual), folder path, created date, expiry. Search; filter by category and customer. `Registrar documento`. | Sidebar, run, customer → origin record. | FR-035 |
| `/administrative/financial` · `Financeiro` (Should) | Due dates and finances. Administrators. | Summary for the current month (receivable, payable, overdue, received). Entries: description, type, customer, amount, due date, status. Filter by type and status. `Novo lançamento`, `Marcar como pago`, `Editar`. | Sidebar, notification → customer. | FR-036 |
| `/notifications` · `Notificações` | Full notification history. Current user. | Title, message, time, read state, `Abrir`. Filter `Não lidas`. `Marcar todas como lidas`. The header bell opens a popover with the five latest notifications and `Ver todas`. | Bell, dashboard → target record. | FR-031 |
| `/settings` | Redirect to `/settings/agency`. | — | — | FR-007 |
| `/settings/agency` · `Agência e serviços` | Agency profile and service catalog. Administrators. | Agency name, website, contact e-mail. Services table with `Novo serviço`, `Editar`, `Arquivar`, `Restaurar`. | Settings nav, onboarding step 1. | FR-007 |
| `/settings/team` · `Equipe` | Team and invitations. Administrators. | Members (name, e-mail, role, status) and pending invitations (e-mail, role, expiry, `Copiar link`, `Cancelar`). `Convidar pessoa`, `Alterar papel`, `Desativar`, `Reativar`. Plan usage hint. | Settings nav, onboarding step 5. | FR-004, FR-005 |
| `/settings/agents` · `Assistente e agentes` | Configure the assistant and the agents. Administrators. | Sections `Assistente`, `Agente comercial`, `Agente de atendimento`, `Agente de projetos`, `Agente administrativo`, each with an `Ativo` toggle and its fields. `Salvar` per section. A preview shows the greeting. | Settings nav, onboarding step 3, simulator notice. | FR-008 |
| `/settings/integrations` · `Integrações` | Simulated channels and storage. Administrators. | WhatsApp: number, status, `Conectar` / `Desconectar`. Storage: provider, root folder, status, `Simular indisponibilidade` switch, `Desconectar` / `Conectar`. | Settings nav, onboarding steps 2 and 4, simulator and run failure notices. | FR-009 |
| `/settings/plan` · `Plano e uso` | Plan limits and usage. Administrators. | Plan name, trial end if applicable, users and pending invitations / limit, conversations in the last 30 days / limit, warning when over the limit. Read-only. | Settings nav, team limit notice. | FR-009 |

### Platform

| Route · page | Purpose and access | Information and actions | Entry → exits | Requirements |
| --- | --- | --- | --- | --- |
| `/platform` · `Visão geral` | Platform health. Platform administrator. | Agency counts by status (active, onboarding, suspended), conversations, runs, and failure rate in the last 30 days, agencies over a plan limit. | Home → agencies list filtered by status. | FR-037 |
| `/platform/agencies` · `Agências` | Find agencies. Platform administrator. | Name, plan, status, users, conversations in the last 30 days / limit, created date. Search; filter by status and plan. | Sidebar, overview → agency detail. | FR-037 |
| `/platform/agencies/:agencyId` · `Agência` | Manage one agency. Platform administrator. | Registration data, administrator contact, plan, status and reason, aggregated usage (users, conversations, leads, proposals, runs in the last 30 days). `Alterar plano`, `Suspender` (requires a reason), `Reativar`. No access to conversation, lead, or proposal content. | List → back. | FR-038 |
| `/platform/plans` · `Planos` | Plan catalog. Platform administrator. | Plan name, user limit, conversation limit (30 days), trial days. Read-only. | Sidebar. | FR-037 |

### Recovery states

| State | When | Actions |
| --- | --- | --- |
| `Página não encontrada` | Unknown path | `Voltar ao início` (profile home) |
| `Registro indisponível` | Unknown or out-of-agency record ID | Link to the parent list |
| `Acesso restrito` | Route not allowed for the profile | `Voltar ao início` |
| Session ended | `401` or `403` for the account or agency | Redirect to `/login` with the reason |

## Priority journeys

Journeys are ordered by dependency. Must journeys: J-01, J-02, J-05–J-08, J-10–J-12, and J-16. Should journeys: J-03, J-04, J-09, and J-13–J-15. Fixture names come from the [mock contracts](mock-contracts.md#fictional-fixtures).

### J-01 — Register an agency and complete onboarding (Must)

- **Actor and goal:** Visitor who becomes the agency administrator; obtain a workspace ready to receive WhatsApp contacts.
- **Entry and preconditions:** `/register`; the e-mail is not in use.
- **Related:** FR-001, FR-003, FR-007–FR-009, BR-001, BR-003.

1. Submit the registration. The agency is created on the trial plan, the administrator session opens, and `/onboarding` shows step 1.
2. Step 1: confirm the agency profile and add at least one service (name, billing type, reference price). Save.
3. Step 2: enter the fictional WhatsApp number and choose `Conectar`. The status becomes `Conectado (simulação)`.
4. Steps 3–5: review the assistant name, tone, and agent toggles; the storage root folder; and invitations. Save or choose `Pular etapa` (defaults apply).
5. Choose `Concluir configuração`. The dashboard opens with zero KPIs and a `Comece pelo simulador` empty state.

**Decisions:** Skip optional steps? Required steps complete? **Alternate and exceptional:** Field errors keep input; a duplicate e-mail offers `Entrar`. Leaving and signing in again resumes the saved step. `Concluir` is disabled with a list of missing items until BR-003 is met. **Postcondition:** Onboarding is complete, and the assistant can answer in the simulator.

### J-02 — Sign in by profile and respect permissions (Must)

- **Actor and goal:** Any registered user; reach the correct area with the correct permissions.
- **Entry:** `/login`, or a protected deep link.
- **Related:** FR-002, FR-005, FR-006, BR-001, BR-002, BR-005.

1. Enter the credentials. The profile's home or the requested deep link opens.
2. A member sees no `Configurações` or `Administrativo` entries. Opening such a URL shows `Acesso restrito`. On a proposal, the member sees `Somente administradores podem decidir sobre propostas.`
3. Use `Sair` to return to `/login`.

**Alternate and exceptional:** Wrong credentials give a general error and keep the e-mail. A deactivated account gets `Sua conta está desativada.` A suspended agency gets `O acesso desta agência está suspenso.` A platform administrator is sent to `/platform`. A link to another agency's record shows `Registro indisponível`. **Postcondition:** Profile-scoped session, or signed-out state.

### J-03 — Invite and join the team (Should)

- **Actor and goal:** Administrator and invited person; add a member with a role.
- **Entry:** `/settings/team` or onboarding step 5.
- **Related:** FR-004, BR-002, BR-004.

1. The administrator chooses `Convidar pessoa`, enters an e-mail and role, and confirms. The invitation appears as pending, with `Copiar link`.
2. The invited person opens `/invitations/:token`, enters a name and password, and joins. The session opens on `/dashboard`.
3. The administrator receives `Convite aceito`. The member appears as active.

**Alternate and exceptional:** E-mail already registered or already invited → field error. Plan user limit reached → `Limite de usuários do plano atingido` with a link to `Plano e uso`. A cancelled or expired link shows `Convite indisponível`. Changing a role or deactivating the last active administrator, or oneself, is refused. **Postcondition:** The new member can sign in with the assigned permissions.

### J-04 — Configure the assistant and agents (Should; activation Must)

- **Actor and goal:** Administrator; make the assistant reflect the agency's offer and voice.
- **Entry:** `/settings/agents` or onboarding step 3.
- **Related:** FR-007, FR-008, BR-006, BR-010, BR-011.

1. Change the assistant's name and tone; the preview updates the greeting.
2. In `Agente comercial`, enable, reorder, or make fields optional (except the always-required ones), add a custom question, set the minimum investment range, and set proposal validity and payment terms. Save.
3. In `Agente de atendimento`, add a knowledge-base entry with keywords and an answer. Save.
4. Open the simulator with a new contact. The greeting uses the new name and tone, the questions follow the new order, and the new FAQ answer is returned for its keyword.

**Alternate and exceptional:** Invalid values (empty name, more than five custom questions, duplicate keywords) show field errors. Deactivating the commercial or support agent sends that intent to `waiting_human`. A brief already started keeps its original configuration (BR-010). **Postcondition:** New interactions use the saved configuration.

### J-05 — Capture a commercial contact through WhatsApp (Must)

- **Actor and goal:** Presenter acting as the contact, then an agency user; turn a WhatsApp conversation into a qualified lead, a complete brief, and a preliminary proposal.
- **Entry:** `/simulator`, using scenario `SIM-01 · Captação comercial completa` or free typing with a new contact.
- **Related:** FR-010, FR-011, FR-016–FR-018, FR-022, FR-031, BR-007–BR-012, BR-017, BR-020.

1. Send the first commercial message. The assistant greets the contact, recognizes the need, and registers a `Novo` lead with `whatsapp` origin. The results strip shows `Lead cadastrado`, and users receive `Novo lead`.
2. Answer the brief questions in the configured order. Option questions (service, investment range) accept a number or name. The brief panel in the conversation and lead pages shows the missing fields.
3. With all required fields answered, the brief is complete. The lead is qualified, a version 1 proposal is generated (`Aguardando revisão`), the lead moves to `Proposta`, and administrators receive `Proposta para revisar`.
4. An agency user opens the lead from the CRM, reviews the brief and timeline, and opens the proposal.

**Decisions:** Is the intent commercial? Is the answer valid? Is the budget at or above the minimum? **Alternate and exceptional:** With a budget below the minimum (`SIM-05`), the lead is `Não qualificado`, stays in `Novo`, and has no proposal; a member can choose `Qualificar manualmente`, which generates the proposal. Two invalid answers to an option question send the conversation to `waiting_human` (J-09). A repeat contact from the same phone reuses the open lead. A phone belonging to a customer creates a new lead linked to that customer. A disconnected WhatsApp blocks the simulator with a link to `Integrações`. **Postcondition:** Lead, brief, and a proposal awaiting review are linked to the conversation.

### J-06 — Review the proposal: edit, adjust, approve, or reject (Must)

- **Actor and goal:** Administrator; make the proposal correct before it reaches the client.
- **Entry:** `Proposta para revisar` notification, dashboard `Pendências`, `/proposals`, or the lead.
- **Related:** FR-024, FR-025, FR-029, FR-031, BR-013, BR-014, BR-018, BR-019.

1. Read version 1 with the brief summary beside it.
2. Optionally choose `Editar`, change items, prices, or text, and save. Version 2 is created and the status stays `Aguardando revisão`.
3. Optionally choose `Pedir ajustes ao agente`, enter instructions and structured changes (for example, a 10% discount). The status becomes `Em ajuste`, and after the simulated delay a new version appears with a change summary. Administrators receive `Nova versão pronta`.
4. Choose `Aprovar`, then confirm in the dialog (which explains the automation trigger). The status becomes `Aprovada`, and the `Organizar documentos da proposta` run starts, linked from the proposal.

**Decisions:** Edit, adjust, approve, or reject? **Alternate and exceptional:** `Rejeitar` requires a reason; the lead returns to `Qualificado`, and `Gerar proposta` becomes available on the lead. Cancelling a dialog changes nothing. If another session created a newer version, the decision is refused with `Esta proposta foi atualizada. Revise a versão mais recente.`, and the page reloads. A member sees the content read-only. If the automation is inactive, approval succeeds and states that no run was started. **Postcondition:** The approved proposal has an attached run, or a rejection is recorded with its reason.

### J-07 — Send the proposal and record the client's response (Must)

- **Actor and goal:** Administrator, then the presenter as the contact; close the commercial cycle.
- **Entry:** Approved proposal.
- **Related:** FR-021, FR-026, FR-027, FR-029, FR-034, FR-036, BR-015–BR-017, BR-023, BR-024.

1. Choose `Enviar ao cliente`, then confirm. The conversation receives the assistant message with the attachment `proposta-{empresa}-v{n}.pdf`. The status becomes `Enviada`, with a valid-until date.
2. In the simulator, the contact replies with an acceptance (`SIM-06` or free text such as `Aceito a proposta`). The proposal becomes `Aceita`, the lead moves to `Ganho`, and a customer is created. `Estruturar pasta do cliente` runs; if the agents are active, a project with tasks and a `Primeira cobrança` receivable are created. Administrators are notified.
3. Open the customer from the proposal or lead and see the proposal, project, and documents.

**Alternate and exceptional:** A refusal (`Não vamos seguir`) gives `Recusada`, and the lead moves to `Perdido` with the stated reason. A negotiation request (`Achei o valor alto, tem desconto?`) moves the lead to `Negociação` and the conversation to `waiting_human`; the administrator can choose `Criar nova versão`, which returns the proposal to review. The administrator can also choose `Registrar resposta` manually. A proposal past its validity becomes `Expirada`, and its administrators are notified. Sending with WhatsApp disconnected is refused. **Postcondition:** The proposal is final (accepted or declined), or back in review for a new version.

### J-08 — Answer a support request and follow it up (Must)

- **Actor and goal:** Presenter as an existing customer, then an agency user; resolve questions and track requests.
- **Entry:** `/simulator` with `SIM-02` or `SIM-03`, or free typing.
- **Related:** FR-011–FR-013, FR-031, BR-008, BR-022.

1. **FAQ:** The customer asks a question that matches the knowledge base (`SIM-02`). The assistant answers, and a request is recorded as `Resolvida pelo agente`.
2. **New request:** The customer asks for a change that has no FAQ match (`SIM-03`, step 1). The assistant opens `ATD-xxxx`, states the return time, and users receive `Nova solicitação`.
3. **Tracking:** The customer asks about progress (`SIM-03`, step 2). The assistant lists the open requests of that phone with their status.
4. An agency user opens the request, chooses `Iniciar atendimento`, then `Concluir` with a resolution note. The contact receives the note in the conversation.

**Alternate and exceptional:** Completing without a note is refused. A tracking question from a phone with no requests gets `Não encontrei solicitações abertas para este número.` A request can be reopened. A disabled support agent sends the conversation to `waiting_human`. **Postcondition:** The request history and the conversation show every status change.

### J-09 — Take over a conversation (Should)

- **Actor and goal:** Agency member; help a contact when the assistant cannot.
- **Entry:** `Atendimento humano solicitado` notification, the dashboard `Pendências`, or the `Aguardando humano` filter.
- **Related:** FR-014, FR-015, BR-007, BR-008.

1. Open the conversation that is `Aguardando humano` and choose `Assumir conversa`. The mode becomes `Com {nome}`, and a system message records the takeover.
2. Type a reply. In the simulator, the contact sees the message under the team member's name, and the assistant does not respond to the contact's next message.
3. Choose `Devolver ao agente`. The assistant resumes the pending question, if any.

**Alternate and exceptional:** Another user who opens an assigned conversation sees `Assumida por {nome}` with `Assumir mesmo assim` (confirmation). Sending after losing the assignment fails with `Esta conversa foi assumida por outra pessoa.` **Postcondition:** The conversation is back in `agent` mode, and the history keeps the team messages.

### J-10 — Manage the pipeline (Must)

- **Actor and goal:** Agency user; keep opportunities current.
- **Entry:** `/crm/leads`.
- **Related:** FR-019, FR-020, BR-009, BR-017.

1. Scan the board columns and counts. Filter by owner or search by name.
2. Move a lead with drag-and-drop or `Mover para…`, choosing an allowed stage.
3. Open `Novo lead`, enter the name, company, phone, and optional e-mail and owner, and save. The lead appears in `Novo` with `manual` origin.
4. Open a lead, assign an owner, edit the data, and view the timeline.

**Alternate and exceptional:** `Ganho` is not offered as a manual target. `Perdido` requires a reason. `Reabrir` sends a lost lead to `Novo`. A duplicate phone with an open lead is refused with a link to the existing lead. The list view is the narrow-screen default. **Postcondition:** Stage, owner, and data changes are reflected on the dashboard funnel and in the timeline.

### J-11 — Configure, monitor, and recover automations (Must)

- **Actor and goal:** Administrator configures; any agency user monitors and retries.
- **Entry:** `/automations`, `/automations/runs`, a failure notification, or the dashboard.
- **Related:** FR-009, FR-028–FR-030, BR-018, BR-019, BR-020.

1. Open the catalog. Activate `Criar pasta do lead` and adjust its folder pattern; the preview shows the resulting path.
2. Trigger an automation (new lead, approval, or acceptance). The run moves through `Na fila` → `Em execução` → `Concluída`, with its steps, folder, and files.
3. In `Integrações`, turn on `Simular indisponibilidade` and trigger another automation. The run shows `Falhou` with the reason at step 1, and users receive `Falha na automação`.
4. Turn the simulated unavailability off, open the run, and choose `Tentar novamente`. Attempt 2 succeeds; attempt 1 stays in the history.

**Alternate and exceptional:** Retrying while the cause persists fails again as a new attempt. Retrying a run whose latest attempt is not failed is refused. A deactivated automation creates no runs. The seeded failed run (`Agência Horizonte`, Nery Advocacia) can be recovered right away. **Postcondition:** The run reflects its latest attempt; documents appear on the origin record and in `Documentos`.

### J-12 — Monitor the workspace through the dashboard and notifications (Must)

- **Actor and goal:** Agency user; know what needs attention and how the operation is doing.
- **Entry:** `/dashboard` or the notification bell.
- **Related:** FR-031, FR-032, FR-033, BR-020, BR-021.

1. Read the KPIs for 30 days; switch to 7 days and compare.
2. Review `Pendências` (proposals to review, conversations awaiting a human, failed runs, unassigned open requests) and open one.
3. Open the bell, choose a notification, and arrive at its record. The notification becomes read and the badge decreases.
4. Use `Marcar todas como lidas` in `/notifications`.

**Alternate and exceptional:** A new agency shows zeros and empty-chart messages. A failed load shows an error with `Tentar novamente`, never false zeros. A notification for a record that no longer exists opens `Registro indisponível`. **Postcondition:** The user reached the records that need action.

### J-13 — Follow project tasks (Should)

- **Actor and goal:** Agency user; deliver what was sold.
- **Entry:** `/projects`, the customer page, or a `Tarefa atrasada` notification.
- **Related:** FR-034, BR-023.

1. Open the project created by an acceptance. Tasks come from the service template, with deadlines.
2. Change the task status to `Em andamento` or `Concluída`, reassign it, or move the deadline. Add `Nova tarefa`.
3. When all tasks are done, the project shows `Concluído`.

**Alternate and exceptional:** Overdue tasks show `Atrasada` with the number of days late and notify the assignee once. **Postcondition:** Project progress is current.

### J-14 — Organize documents and due dates (Should)

- **Actor and goal:** Administrator; keep documents and financial due dates under control.
- **Entry:** `/administrative/documents`, `/administrative/financial`, or a due-date notification.
- **Related:** FR-035, FR-036, BR-024.

1. Filter documents by category or customer and open a document's origin.
2. Choose `Registrar documento` (for example, a contract with an expiry date). The agent assigns the category.
3. In `Financeiro`, review the month summary, filter overdue entries, and choose `Marcar como pago`. Add an entry for a payable.

**Alternate and exceptional:** A member opening these routes sees `Acesso restrito`. An entry due within the reminder window notifies administrators once. **Postcondition:** Summary and statuses reflect the change.

### J-15 — Administer the platform (Should)

- **Actor and goal:** Platform administrator; oversee agencies and plans.
- **Entry:** `/platform`.
- **Related:** FR-037, FR-038, BR-005, BR-025.

1. Review the overview and open the agencies whose usage exceeds their plan.
2. Open an agency, choose `Alterar plano`, and confirm. The limits update right away.
3. Choose `Suspender`, enter a reason, and confirm. That agency's users can no longer sign in. Choose `Reativar` to restore access.

**Alternate and exceptional:** Suspending without a reason is refused. Active sessions of a suspended agency end on their next request. **Postcondition:** Plan and status changes are recorded with the actor and time.

### J-16 — Restore the demo (Must)

- **Actor and goal:** Presenter; replay the scenarios from a clean state.
- **Entry:** User menu or `/login`.
- **Related:** FR-039, BR-026.

1. Choose `Restaurar demonstração` and confirm. All data returns to the seed with dates relative to the new D0, every session ends, and `/login` opens with `Dados da demonstração restaurados.`

**Alternate and exceptional:** Cancelling changes nothing. **Postcondition:** The seed state, with no sessions.

## Flow diagrams

### Commercial chain

```mermaid
flowchart LR
    msg[Contact message] --> intent{Intent}
    intent -- Commercial --> lead[Lead: Novo]
    lead --> brief[Collect brief fields]
    brief --> complete{All required fields?}
    complete -- No --> brief
    complete -- Yes --> qual{Budget at or above minimum?}
    qual -- No --> notq[Não qualificado] -- Manual qualification --> gen
    qual -- Yes --> gen[Proposal v1: Aguardando revisão]
    gen --> review{Admin decision}
    review -- Edit or adjust --> gen
    review -- Reject --> rejected[Rejeitada; lead back to Qualificado]
    review -- Approve --> approved[Aprovada] --> rpa1[Run: organize documents]
    approved --> sent[Enviada]
    sent --> resp{Client response}
    resp -- Accept --> won[Aceita; lead Ganho; customer] --> rpa2[Run: customer folder]
    won --> project[Project and receivable]
    resp -- Decline --> lost[Recusada; lead Perdido]
    resp -- Negotiate --> nego[Lead Negociação; waiting human] --> newv[New version] --> gen
    sent -- Validity passes --> expired[Expirada] --> newv
```

### Proposal status

```mermaid
stateDiagram-v2
    [*] --> pending_review
    pending_review --> pending_review: edit (new version)
    pending_review --> adjusting: request adjustments
    adjusting --> pending_review: agent version ready
    pending_review --> approved
    pending_review --> rejected
    approved --> sent
    sent --> accepted
    sent --> declined
    sent --> expired
    sent --> pending_review: new version
    expired --> pending_review: new version
    rejected --> [*]
    accepted --> [*]
    declined --> [*]
```

### Conversation mode

```mermaid
stateDiagram-v2
    [*] --> agent
    agent --> waiting_human: human requested, repeated misunderstanding, negotiation, or inactive agent
    agent --> human: team takes over
    waiting_human --> human: team takes over
    waiting_human --> agent: proposal sent
    human --> human: another member takes over
    human --> agent: return to agent
```

### Automation run

```mermaid
stateDiagram-v2
    [*] --> queued
    queued --> running
    running --> succeeded
    running --> failed
    failed --> queued: retry (new attempt)
    succeeded --> [*]
```

## Navigation behavior

- Browser back and forward work everywhere. Detail pages have an explicit link to their parent list.
- After a successful write, the affected list, detail, badges, and dashboard data refresh. Other tabs pick up changes when they regain focus.
- Dialogs and drawers stay on the current route. Cancelling or pressing Escape returns focus to the control that opened them.
- Following a notification marks it as read and opens its target. Proposal targets open the current version; run targets open the run with the referenced attempt highlighted.
- Following a deep link to `#brief` or `#proposal` focuses that section's heading after data loads.
- On narrow screens, the sidebar becomes a drawer, the CRM defaults to the list view, and the conversation side panel moves below the transcript.
