# MarketingFlow AI screen specifications

These specifications describe each screen's content, actions, and states. Access and navigation are in the [route catalog](navigation-flow.md#page-and-route-catalog), data and errors in the [mock contracts](mock-contracts.md), shared presentation in the [design system](design-system.md), and verification in the [acceptance criteria](acceptance-criteria.md). Quoted labels are the Brazilian Portuguese interface text.

## Shared behavior

- **Demo identity.** The agency and platform shells show a `Demonstração` badge. The simulator, the integration settings, and any automation output that refers to files or messages carry the label `Simulação`. Public forms ask only for fictional data.
- **Loading.** Announce initial loading with skeletons that match the final layout and an accessible status. Keep the last confirmed data visible while refreshing, with a discreet indicator.
- **Empty and no results.** An empty dataset explains what creates the first item and links to that action, when the user can perform it. A search or filter with no matches says so and offers `Limpar filtros`.
- **Errors.** A failed read shows `Não foi possível carregar…` with `Tentar novamente`, never zeros or empty lists in its place. A failed refresh of existing data keeps it visible with a warning. `Registro indisponível` and `Acesso restrito` follow the [recovery states](navigation-flow.md#recovery-states).
- **Forms.** Every field has a visible label, and required fields are marked. Field errors appear beside the field, and general errors appear above the actions. Input is preserved after any error. Submit buttons show a pending state and prevent duplicate submission. Success is announced with a notification toast, and the affected data refreshes.
- **Conflicts.** On any `409`, show the API message, reload the affected record, and keep the user on the page so they can decide again with current data.
- **Dialogs.** Confirmation dialogs state the consequence, put initial focus on `Cancelar`, close with Escape, and return focus to the trigger. Destructive or irreversible decisions (rejection, suspension, reset, deactivation) use a danger-styled confirm button.
- **Statuses.** Use the labels in the [enumerations](mock-contracts.md#enumerations-and-labels) consistently, as a badge with text plus an optional icon. Color is never the only cue.
- **Formats.** Money as `R$ 1.234,56`; dates as `dd/mm/aaaa`; times as `HH:mm`; relative times (`há 3 horas`) with the absolute time in a tooltip and accessible label. Phone numbers are masked in lists (`(00) •••••-0101`) and shown in full in detail views.
- **Permissions.** Controls for actions the role cannot perform are not rendered. Where a member would otherwise expect an action (for example, on proposals), a neutral notice explains who can act.

## Public screens

### `Entrar` (`/login`)

A centered form with the product name and the subtitle `Plataforma de automação para agências`. Fields: `E-mail` and `Senha`, with an `Entrar` button and the link `Cadastrar minha agência`. A collapsible panel, `Contas de demonstração`, lists the fixture accounts by profile, each with `Usar esta conta` to fill the form. `Restaurar demonstração` opens a confirmation dialog.

| State | Behavior |
| --- | --- |
| Arrival after a reset, sign-out, suspension, or deactivation | An inline alert with the reason (`Dados da demonstração restaurados.`, `Sessão encerrada.`, `O acesso desta agência está suspenso.`, `Sua conta está desativada.`). |
| Invalid credentials | General error `E-mail ou senha incorretos.` The e-mail stays filled; focus moves to the password. |

### `Cadastrar agência` (`/register`)

Fields: `Nome da agência`, `Seu nome`, `E-mail`, `Senha de demonstração` (with a hint: at least 8 characters). Show the note `Sua agência começa no plano Teste gratuito por 14 dias.` Secondary link: `Já tenho conta`. A duplicate e-mail shows the field error plus a link to `Entrar`.

### `Aceitar convite` (`/invitations/:token`)

Heading `Entrar na equipe da {agência}`, with the role and the invited e-mail read-only. Fields: `Seu nome`, `Senha de demonstração`. States: valid (form shown); unavailable (`Convite indisponível` with the explanation that it expired, was cancelled, or was already used, plus a link to `Entrar`); signed in (`Saia da conta atual para aceitar este convite.` with `Sair`).

## Onboarding (`/onboarding`)

A full-width layout without the sidebar: a horizontal stepper (vertical on mobile) with five steps, the current step's form, and a footer with `Voltar`, `Pular etapa` (steps 3–5 only), and `Salvar e continuar`. `Concluir configuração` appears on step 5 and is enabled when BR-003 is satisfied; when it is disabled, a list explains what is missing, with links to the steps.

| Step | Content |
| --- | --- |
| 1 · `Agência e serviços` | Agency name, website, and contact e-mail; a services list with `Adicionar serviço` (dialog with the full service form; see [Agência e serviços](#agência-e-serviços-settingsagency)). At least one active service is required. |
| 2 · `WhatsApp` | `Número do WhatsApp` field and `Conectar`. After connecting: `Conectado (simulação)`, the number, and `Desconectar`. Explains that no real WhatsApp account is used. |
| 3 · `Assistente e agentes` | Assistant name, tone (segmented control with a live greeting preview), and toggles for the four agents. Links to the full editor after onboarding. |
| 4 · `Documentos` | Root folder field (default `MarketingFlow/{agência}`) and the active automations list as information. |
| 5 · `Equipe` | Invitation form (e-mail and role) and the list of invitations created, each with `Copiar link`. |

Progress is saved per step. Reloading or signing in again resumes the current step.

## Agency shell

- **Header:** product name, agency name, `Demonstração` badge, a notification bell with an unread badge (the popover lists the five latest notifications, each with title, relative time, and an unread dot, plus `Marcar todas como lidas` and `Ver todas`), and the user menu (name, role, `Restaurar demonstração`, `Sair`).
- **Sidebar:** the [information architecture](navigation-flow.md#information-architecture) with count badges (`Conversas` waiting for a human, `Propostas` awaiting review for administrators, `Solicitações` open). Group items expand to show children; the active item is highlighted and announced as the current page.
- **Onboarding notice:** for members of an agency in onboarding, a dashboard alert says `A configuração da agência ainda não foi concluída.`

## `Painel` (`/dashboard`)

**FR-032 · API-027.** A page heading with the agency name and a period segmented control (`Hoje`, `7 dias`, `30 dias`, `90 dias`).

1. **KPI grid:** eight cards in the order of the [dashboard metrics](mock-contracts.md#dashboard-metrics). Each card has a label, a value, and either a comparison (`+5 vs. período anterior`, with an arrow and text) or `Situação atual`. Runs show the success detail. Each card links to its list with the matching filter (leads, proposals by status, customers, runs, conversations waiting for a human, open requests).
2. **Charts:** `Funil de leads` (horizontal bars by stage; selecting a bar opens the filtered leads list), `Novos leads` (line or bar chart per day or week), and `Execuções por resultado` (bar chart). Every chart has a visible text summary and an accessible data table alternative.
3. **`Pendências`:** a list of the items that need action, each with an icon, label, age, and action (`Revisar`, `Atender`, `Ver execução`, `Atribuir`). Empty state: `Nada pendente por aqui.`
4. **`Atividade recente`:** the ten newest events, each with its actor, sentence, relative time, and link.

| State | Behavior |
| --- | --- |
| New agency | KPIs show `0`. Charts show `Sem dados no período`. The pending list is empty, and a callout `Comece pelo simulador` links to `/simulator`. |
| Period changed | Cards and charts reload in place; the selected period stays until the page is left. |
| Load failure | A single error block with `Tentar novamente`; KPIs are not rendered. |

## Conversations

### `Conversas` (`/conversations`)

**FR-015 · API-028.** Toolbar: search (`Buscar por nome ou telefone`), mode filter, topic filter, `Atribuídas a mim` switch, and `Abrir simulador`. Rows show the contact (name and masked phone), the last message preview, the topic badge, the mode badge (`Aguardando humano` is emphasized), the assignee, and the relative time. Selecting a row opens the detail. On mobile, rows stack as cards.

Empty: `Nenhuma conversa ainda. Use o simulador para enviar a primeira mensagem como um contato.` with `Abrir simulador`.

### `Conversa` (`/conversations/:conversationId`)

**FR-014, FR-015, FR-017, FR-033 · API-029–API-032, API-043.** Two columns on wide screens (the side panel moves below on narrow ones).

- **Header:** contact name, full phone, `WhatsApp (simulação)`, the mode badge, and actions by mode: `Assumir conversa` (agent or waiting), `Devolver ao agente` (assignee), `Assumir mesmo assim` (assigned to someone else, with a confirmation dialog), and `Abrir no simulador`.
- **Transcript:** chronological messages grouped by day. Contact messages are aligned left; assistant and team messages right, labeled `Assistente {nome}` or the team member's name; system messages are centered in muted text (for example, `Bruno Teles assumiu a conversa`). Attachments appear as a file chip (`proposta-…-v2.pdf`) linking to the proposal. The transcript is a log region with new messages announced politely.
- **Composer:** visible only to the assignee in `human` mode: `Mensagem`, `Enviar` (Enter sends, Shift+Enter adds a line). Otherwise, show an explanation: `O agente está respondendo esta conversa.`, `Aguardando alguém da equipe. Assuma para responder.`, or `Em atendimento por {nome}.`
- **Side panel:**
  - `Lead` or `Cliente` card with stage or customer since, and a link.
  - `Briefing` card (`#brief`) with progress (`4 de 5 informações obrigatórias`), answers, missing fields marked `Aguardando informação`, the pending question highlighted, and `Editar briefing` (a dialog with one field per answer, using option selects for service and budget).
  - `Proposta` card with status, version, totals, and a link.
  - `Solicitações` list with protocol and status.

| State | Behavior |
| --- | --- |
| Agent mode, brief in progress | The brief card highlights the pending question. |
| Waiting human | A warning banner: `O contato pediu atendimento humano` (or the reason: `não foi possível entender`, `pedido de negociação`, `agente inativo`). |
| Human mode | The composer is enabled for the assignee. A send failure keeps the text and shows `Tentar novamente`. |
| Lost assignment | On `409 CONVERSATION_NOT_ASSIGNED`, the text is kept, the header refreshes, and `Esta conversa foi assumida por outra pessoa.` is shown. |

## `Simulador do WhatsApp` (`/simulator`)

**FR-010, FR-011 · API-028, API-029, API-033–API-035.** Persistent banner: `Simulação: você está no papel do contato. Nenhuma mensagem real é enviada.` Three areas: the contact picker and scenarios on the left; the phone-style thread in the center; the results on the right (below on narrow screens).

- **Contact picker:** a searchable select of existing conversations, plus `Novo contato`, which reveals `Nome no WhatsApp` and `Telefone` (masked input, `+55 00 …` hint). Changing contact reloads the thread.
- **Thread:** shown from the contact's perspective. Contact messages are on the right, and agency messages on the left, labeled with the assistant's name or the team member's name. A typing indicator `{assistente} está digitando…` appears while the request runs (minimum 600 ms). Composer: `Escreva como o contato`, `Enviar`.
- **Scenarios:** cards for each SIM-01 to SIM-06 scenario, with name, contact, description, status (`Disponível`, `Em andamento 2/6`, `Concluído`, or `Indisponível` with the reason), and `Iniciar` or `Enviar próxima mensagem`. The next scripted message is previewed before sending. A completed scenario shows `Ver conversa`.
- **Results:** a chronological list of the effects of each message (`Lead cadastrado`, `Briefing completo`, `Proposta gerada`, `Solicitação ATD-0004 aberta`, `Atendimento humano solicitado`, `Proposta aceita`, `Automação iniciada`), each linking to its record, plus `Ver conversa no painel`.

| State | Behavior |
| --- | --- |
| WhatsApp disconnected | The composer and scenario actions are disabled with `Conecte o WhatsApp em Integrações para usar o simulador.` (link shown to administrators; members see `Peça a um administrador para conectar o WhatsApp.`). |
| Conversation with a person | Messages are delivered; a note explains `A conversa está com a equipe; o agente não responderá.` |
| Send failure | The unsent message stays in the composer with `Tentar novamente`; retry reuses its `client_message_id`. |

## CRM

### `Leads` (`/crm/leads`)

**FR-019 · API-036–API-038, API-041.** Header with the total and `Novo lead`. A view switch (`Quadro` / `Lista`, reflected in `?view`). Filters: search, owner (including `Sem responsável`), and qualification.

- **Board:** six columns with stage name and count. Cards show name, company, qualification badge (only when not `qualified`), owner avatar or `Sem responsável`, source icon with text, and time in stage. Cards can be dragged to allowed columns; disallowed targets are dimmed. Every card has a `Mover para…` menu listing only allowed stages. Dropping on or choosing `Perdido` opens the lost-reason dialog (reason select plus optional note). Each column shows up to 50 cards, then `Ver todos na lista`.
- **List:** a table with name, company, stage, qualification, owner, source, created date, and actions. Horizontal scroll is contained.
- **`Novo lead` dialog:** `Nome`, `Telefone`, `Empresa`, `E-mail`, `Responsável`, `Observações`. A duplicate phone shows `Já existe um lead aberto para este telefone.` with `Abrir lead`.

Empty: `Nenhum lead ainda. Leads aparecem aqui quando o agente comercial identifica um interesse no WhatsApp ou quando você cadastra um manualmente.`

### `Lead` (`/crm/leads/:leadId`)

**FR-016–FR-020, FR-022 · API-039–API-044.** Header: name, company, stage badge, qualification badge, and owner select; actions `Editar`, `Mover etapa`, `Marcar como perdido` or `Reabrir`, and `Ver conversa`. A summary row shows phone, e-mail, source, created date, linked customer, and the lost reason when present.

Tabs:

- `Briefing`: answers in order with status (`Completo` or `Em coleta`). `Editar briefing`. For a `Não qualificado` lead, an explanatory alert (`Faixa de investimento abaixo do mínimo configurado (R$ 2.000 a R$ 5.000).`) with `Qualificar manualmente` (confirmation states that a proposal will be generated if the brief is complete). `Gerar proposta` is shown when the brief is complete, the lead is qualified, and there is no open proposal.
- `Propostas`: a list of number, version, status, totals, and date.
- `Documentos`: names, folders, and origins of the lead's documents; empty `Nenhum documento organizado ainda.`
- `Linha do tempo`: events with actor and time (created, stage changes, brief completed, qualification, proposal events, runs, notes).

### `Clientes` (`/crm/customers`) and `Cliente` (`/crm/customers/:customerId`)

**FR-021 · API-045, API-046.** List: name, main contact, `Cliente desde`, open requests, active projects; search. Empty: `Clientes aparecem quando uma proposta é aceita.` Detail: header with name, contact, `Cliente desde`, and links to the origin lead and the conversation. Tabs `Propostas`, `Solicitações`, `Projetos`, and `Documentos`, each with its own empty message. No edit or delete controls.

## Proposals

### `Propostas` (`/proposals`)

**FR-023 · API-047.** Filters: search and status (multi-select). Rows show number, title, lead or company, version, status, `Mensal` and `Único` totals, `Válida até`, and update time. Empty: `Propostas são geradas quando o agente comercial completa um briefing qualificado.`

### `Proposta` (`/proposals/:proposalId`)

**FR-022–FR-027 · API-048–API-054.** Header: number, title, status badge, `Versão {n}`, the lead link, and the actions allowed for the status and role.

| Status | Admin actions | Notes |
| --- | --- | --- |
| `Aguardando revisão` | `Editar`, `Pedir ajustes ao agente`, `Aprovar`, `Rejeitar` | — |
| `Em ajuste` | None | A progress message, `O agente está preparando uma nova versão…`, with polling. |
| `Aprovada` | `Enviar ao cliente` | `Aprovada por {nome} em {data}` and `Ver automação` (or `Nenhuma automação foi iniciada: a automação está inativa.`). |
| `Enviada` | `Registrar resposta`, `Criar nova versão` | `Enviada em {data} · válida até {data}`. A link to the attachment message in the conversation. |
| `Negociação` (lead stage) while `Enviada` | Same as `Enviada` | A highlighted alert `O cliente pediu negociação`, quoting the message. |
| `Expirada` | `Criar nova versão` | — |
| `Aceita` / `Recusada` / `Rejeitada` | None | Decision details (who, when, reason, note). Read-only. |

Members see the content and history with the notice `Somente administradores podem decidir sobre propostas.`

- **Content:** title, scope summary, an items table (description, billing type, quantity, unit price, subtotal), discount, totals (`Total mensal`, `Total único`), deliverables, validity days, payment terms, and notes.
- **Side panel:** a brief summary (link to `#brief` on the lead), a versions list (selecting one opens `?version=n` read-only with the banner `Você está vendo a versão {n}. Voltar para a versão atual.`), and the decision history.
- **Edit mode:** the content becomes a form. Items can be added from the service catalog or as free items, reordered, and removed (at least one). Totals update live. `Salvar nova versão` requires a change summary (prefilled `Edição manual`). Leaving with unsaved changes asks for confirmation.
- **`Pedir ajustes ao agente` dialog:** `Instruções` textarea plus optional `Desconto (%)`, `Incluir serviços`, `Remover itens`, and `Validade (dias)`.
- **`Aprovar` dialog:** `Aprovar a versão {n}? A automação "Organizar documentos da proposta" será iniciada.` (or a note that it is inactive). The proposal is not sent automatically.
- **`Rejeitar` dialog:** a reason select (required) and a note (required for `Outro`). The text explains that the lead returns to `Qualificado`.
- **`Enviar ao cliente` dialog:** `Enviar a versão {n} para {contato} pelo WhatsApp (simulação)?`
- **`Registrar resposta` dialog:** a response type radio (`Aceita`, `Recusada`, `Pediu negociação`), a note, and a lost reason for `Recusada`.

## Support requests

### `Solicitações` (`/support-requests`)

**FR-013 · API-055.** Filters: search, status, category, `Atribuídas a mim`. Rows show protocol, contact or customer, subject, category, status (with `Resolvida pelo agente` distinguished), assignee, and opened time. Empty: `Nenhuma solicitação. Pedidos de clientes pelo WhatsApp aparecem aqui.`

### `Solicitação` (`/support-requests/:requestId`)

**FR-012, FR-013 · API-056, API-057.** Header with protocol, subject, and status. Details: contact, customer link, category, opened time, description (the original message), assignee select, and status history. Actions by status: `open` → `Iniciar atendimento` (assigns the user if there is no assignee); `open` or `in_progress` → `Concluir` (dialog with a required `Nota de resolução` and the preview `Esta nota será enviada ao contato pelo WhatsApp (simulação).`); `resolved` → `Reabrir`. `Ver conversa` is always shown.

## Automations

### `Automações` (`/automations`)

**FR-028 · API-058, API-060.** Introduction: `Automações executam tarefas repetitivas de pastas e documentos no armazenamento simulado.` Cards show name, description, trigger (`Quando: proposta aprovada`), status badge, the admin `Ativa` switch (with a confirmation when deactivating: `Novos eventos não serão processados enquanto estiver inativa.`), the last run with status and time, and counts. A storage problem shows a banner: `O armazenamento está desconectado` or `Indisponibilidade simulada ativa`, linking to `Integrações`.

### `Automação` (`/automations/:automationId`)

**FR-028 · API-059–API-061.** Trigger, ordered actions, `Padrão da pasta` (an admin form with token chips `{empresa}`, `{contato}`, `{ano}` and a live preview such as `MarketingFlow/Agência Horizonte/Leads/Flor de Sal`), the active switch, and a table of the ten latest runs with `Ver todas`.

### `Execuções` (`/automations/runs`)

**FR-030 · API-061.** Filters: automation and status (in the URL). Rows show automation, origin, status, attempts, start, and update time. Empty: `Nenhuma execução ainda. Execuções aparecem quando um gatilho ativo acontece.`

### `Execução` (`/automations/runs/:runId`)

**FR-029, FR-030 · API-062, API-063.** Header: automation name, status badge, origin link, and `Tentar novamente` when the latest attempt failed. Attempt cards, newest expanded (or the attempt from the notification link, highlighted), each with number, status, queued, started, and finished times, and the step list with a status per step. A failure shows the reason in an alert plus guidance: `Verifique o armazenamento em Integrações e tente novamente.` Output: the folder path and file chips linked to documents (members see names only), labeled `Simulação`.

| State | Behavior |
| --- | --- |
| `Na fila` / `Em execução` | Live polling; steps update; retry hidden. |
| `Falhou` | Reason and retry. A retry in progress disables the button; on success the new attempt appears queued. |
| `Concluída` | Output section. Earlier failed attempts remain listed. |
| Retry conflict | `Esta execução já foi atualizada.` and a reload. |

## Projects (Should)

### `Projetos` (`/projects`) and `Projeto` (`/projects/:projectId`)

**FR-034 · API-068–API-071.** The list shows customer, service, status, progress bar with `{done}/{total}` text, overdue count, and next deadline; it can be filtered by status. Empty: `Projetos são criados quando uma proposta é aceita e o agente de projetos está ativo.`

The detail has a header with the customer and service, links to the customer and proposal, and `Nova tarefa`. The task table shows title, assignee select, deadline date picker, status select, and the `Atrasada há {n} dias` badge. Changes save inline with feedback; a failure restores the previous value and explains why. On mobile, tasks stack as cards.

## Administrative (Should, administrators)

### `Documentos` (`/administrative/documents`)

**FR-035 · API-072, API-073.** Filters: search, category, customer, origin. Rows show name, category badge, customer or lead, origin (`Automação` with a run link, or `Manual`), folder, created date, and expiry (`Vence em {data}` when present). `Registrar documento` opens a dialog with `Nome do arquivo`, `Cliente ou lead`, and `Vencimento`, and states that the category is defined by the administrative agent. All files are labeled `Simulação`.

### `Financeiro` (`/administrative/financial`)

**FR-036 · API-074–API-077.** A month selector and four summary cards (`A receber`, `A pagar`, `Vencidos`, `Recebido no mês`). A table with description, type, customer, amount, due date, and status (`A vencer`, `Vencido`, `Pago em {data}`), filterable by type and status. Actions: `Novo lançamento` (dialog), `Editar`, `Marcar como pago` (confirmation), and `Desfazer pagamento`. Agent-created entries show `Criado pelo agente administrativo`.

## Notifications (`/notifications`)

**FR-031 · API-064–API-067.** Tabs `Todas` and `Não lidas`; `Marcar todas como lidas`. Items show an icon by type, title, message, relative time, an unread marker (with text for screen readers), and `Abrir`. Opening an item marks it as read. Empty: `Você não tem notificações.` / `Nenhuma notificação não lida.`

## Settings (administrators)

### `Agência e serviços` (`/settings/agency`)

**FR-007 · API-008, API-009, API-012–API-014.** The profile form (`Nome da agência`, `Site`, `E-mail de contato`). A services table with name, billing type, reference price, status, and actions (`Editar`, `Arquivar` / `Restaurar`). The service dialog has `Nome`, `Descrição`, `Cobrança`, `Preço de referência`, `Entregáveis` (list input), `Palavras-chave para o assistente` (tags), and `Modelo de tarefas` (rows of title and `dias após o aceite`). Archiving the last active service is refused with an explanation.

### `Equipe` (`/settings/team`)

**FR-004 · API-015–API-019, API-026.** Usage line `{n} de {limite} usuários (inclui convites pendentes)`. Members table with name, e-mail, role select, status, and `Desativar` / `Reativar`. Self-changes are disabled with a tooltip. Pending invitations show e-mail, role, expiry, `Copiar link`, and `Cancelar`. `Convidar pessoa` opens a dialog with `E-mail` and `Papel`, then shows the link to copy. At the limit, the button is disabled with `Limite de usuários do plano atingido.` and a link to `Plano e uso`.

### `Assistente e agentes` (`/settings/agents`)

**FR-008 · API-020–API-022.** One section per card, each saved independently:

- `Assistente`: name, tone, greeting message, and a greeting preview.
- `Agente comercial`: `Ativo` switch. `Perguntas do briefing` is an ordered list with drag handles and up/down buttons, an `Habilitada` switch, and an `Obrigatória` switch (locked for `Necessidade` and `Serviço de interesse`). `Perguntas personalizadas` allows up to 5. `Investimento mínimo para qualificação` is a select that includes `Sem mínimo`. Also `Validade da proposta (dias)`, `Condições de pagamento`, and `Texto de apresentação`.
- `Agente de atendimento`: `Ativo`, `Prazo de retorno informado`, and `Base de respostas` (a list of entries with title, keyword tags, and answer, with add, edit, remove, and reorder).
- `Agente de projetos`: `Ativo` and `Notificar tarefas atrasadas`.
- `Agente administrativo`: `Ativo` and `Lembrar vencimentos com antecedência de (dias)`.

Deactivating the commercial or support agent asks for confirmation explaining that the matching conversations go to the team.

### `Integrações` (`/settings/integrations`)

**FR-009 · API-023–API-025.** A `WhatsApp Business (simulação)` card with status, number, and `Conectar` / `Desconectar` (disconnecting needs confirmation: `O simulador e o envio de propostas ficarão indisponíveis.`). A `Armazenamento (simulação)` card with provider `Drive simulado`, `Pasta raiz`, status with `Conectar` / `Desconectar`, and a `Simular indisponibilidade` switch with the hint `Use para demonstrar falhas e novas tentativas nas automações.`

### `Plano e uso` (`/settings/plan`)

**FR-009 · API-026.** Plan name, `Teste gratuito até {data}` when applicable, and progress bars with text for users (active and pending invitations) and conversations in the last 30 days. An over-limit warning reads `Uso acima do limite do plano. Fale com a equipe MarketingFlow AI.` The page is read-only.

## Platform (Should)

### `Visão geral` (`/platform`)

**FR-037 · API-078.** Cards: active agencies, agencies in onboarding, suspended agencies, conversations (30 days), runs (30 days), and failure rate. A table `Agências acima do limite` with name, plan, users/limit, and conversations/limit, linking to the detail. Empty: `Nenhuma agência acima do limite.`

### `Agências` (`/platform/agencies`) and `Agência` (`/platform/agencies/:agencyId`)

**FR-037, FR-038 · API-079–API-083.** The list shows name, plan, status, users, conversations/limit (highlighted when over the limit), and created date, with search and filters for status, plan, and `Acima do limite`.

The detail shows registration data, administrator contact, onboarding progress, plan and status, usage cards (30 days), and the status history. `Alterar plano` opens a dialog with a plan select and the new limits. `Suspender` requires a reason and warns `Os usuários da agência não poderão entrar.` `Reativar` asks for confirmation. A notice states `Por privacidade, o conteúdo de conversas, leads e propostas não é exibido.`

### `Planos` (`/platform/plans`)

**FR-037 · API-084.** A table with plan name, user limit, conversation limit (30 days), and trial days. Read-only.
