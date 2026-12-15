# MarketingFlow AI acceptance criteria

## Validation scope

These criteria verify the [PRD](prd.md) through the [priority journeys](navigation-flow.md#priority-journeys). They use only the [fictional fixtures and mock API](mock-contracts.md). They define checks for the future prototype, not results from the current template.

- **Baseline.** Unless a criterion says otherwise, start with `Restaurar demonstração` and keep the browser clock on D0, the reset day. "Lia" is the Horizonte administrator, "Bruno" the Horizonte member, "Caio" the Maré administrator, and "Rafael" the platform administrator. Credentials are in the [accounts table](mock-contracts.md#accounts-and-agencies).
- **Chaining.** A criterion whose precondition names another criterion continues from that end state without a reset.
- **Clock.** Criteria that mention `D+n` move the browser clock forward without resetting.
- **Evidence.** UI checks use the routes in the [route catalog](navigation-flow.md#page-and-route-catalog). API checks call the same local mock with the active `X-Demo-Session`.
- **Priority.** Criteria for Must requirements must pass for sign-off. Criteria in sections marked **Should** must pass for the Should scope, or be recorded as an approved deviation.

## Access, onboarding, and team

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-001 · New agency registration | FR-001, BR-001 | A visitor at `/register` with an unused e-mail | They submit valid agency name, name, e-mail, and password | `/onboarding` opens on step 1. The session user is `Administrador` of the new agency, which has status `Em configuração` and plan `Teste gratuito` ending at D+14. |
| AC-002 · Registration validation | FR-001, NFR-006 | The registration form | They submit empty fields, an invalid e-mail, and a 7-character password; separately, they send API-001 with an unknown key | Each invalid field shows its own error, the entered values remain, and no account is created. The API returns `400 INVALID_INPUT` with field errors. |
| AC-003 · Duplicate e-mail | FR-001, BR-001 | The Horizonte seed | They register with ` HORIZONTE@example.test ` | The API returns `409 EMAIL_ALREADY_EXISTS` with an `email` error. The form keeps the input and offers `Entrar`. Lia's account is unchanged. |
| AC-004 · Required onboarding steps | FR-003, FR-007, FR-009, BR-003 | AC-001 completed | They try `Concluir configuração` before adding a service; then they add a service, connect WhatsApp, skip steps 3–5, and complete | First, completion is disabled and lists `Serviços` and `WhatsApp`, and API-011 returns `409 ONBOARDING_INCOMPLETE`. After the required steps, the agency is `Ativa`, `/dashboard` shows all eight KPIs at `0` and `Comece pelo simulador`, and the defaults for agents and storage are applied. |
| AC-005 · Resume onboarding | FR-002, FR-003, BR-003 | Brisa's account (onboarding at step 2) | Sign in as Ana, then open `/crm/leads` directly | Both arrivals land on `/onboarding` at step 2 with step 1 marked completed. |
| AC-006 · Profile homes and deep links | FR-002, FR-005 | Signed out | Open `/proposals/prop_horizon_pedal` and sign in as Lia; sign out; sign in as Rafael | Lia's first visit redirects to `/login`, then returns to the proposal after sign-in. Rafael lands on `/platform`. |
| AC-007 · Blocked sign-in | FR-002, BR-005 | Seed | Sign in with a wrong password for Lia; sign in as Davi (Farol, suspended) | The wrong password shows `E-mail ou senha incorretos.` with the e-mail retained. Davi gets `O acesso desta agência está suspenso.` and no session. |
| AC-008 · Sign-out and invalid session | FR-002 | Lia signed in, with her session key recorded | Choose `Sair`, call API-027 with the old key, then open `/dashboard` | The API returns `401 INVALID_SESSION`. The route redirects to `/login`. |
| AC-009 · Invite and join (Should) | FR-004, BR-004, BR-020 | Lia at `/settings/team` (3 of 5 users) | Invite `diana@horizonte.example.test` as `Membro`, copy the link, sign out, open it, and accept with a name and password | The invitation appears pending (4 of 5). The accepted link opens `/dashboard` as Diana (Membro). Signing back in as Lia shows Diana as active and a `Convite aceito` notification. |
| AC-010 · Invitation rules (Should) | FR-004, BR-004 | Lia at `/settings/team` | Invite `bruno@horizonte.example.test`; invite `carol@horizonte.example.test` again; cancel Carol's invitation and open `/invitations/convite-horizonte-carol`; separately, reset, move the clock to D+6, and open the same link | The responses are `409 EMAIL_ALREADY_EXISTS` and `409 INVITATION_ALREADY_PENDING`, each with an `email` error. The cancelled link and the expired link both show `Convite indisponível`. |
| AC-011 · Team safeguards (Should) | FR-004, BR-002 | Lia is the only administrator | Lia tries to deactivate herself and to change her own role; she deactivates Bruno while Bruno is signed in elsewhere; Bruno acts; Lia reactivates Bruno | The self-changes are disabled in the UI, and the API returns `409 SELF_CHANGE_NOT_ALLOWED`. Bruno's next request returns `403 ACCOUNT_DEACTIVATED`, and he lands on `/login` with `Sua conta está desativada.` After reactivation, he can sign in. |

## Permissions and isolation

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-012 · Member restrictions | FR-005, BR-002 | Bruno signed in | Inspect navigation; open `/settings/agents` and `/administrative/financial`; open PROP-0008; open the automation catalog; call API-051, API-060, and API-074 | There is no `Configurações` or `Administrativo` item. Both routes show `Acesso restrito`. PROP-0008 shows its content, the versions, and `Somente administradores podem decidir sobre propostas.`, without decision buttons. The catalog has no `Ativa` switch. Each API call returns `403 FORBIDDEN`, and no data changes. |
| AC-013 · Member allowed actions | FR-005, BR-002 | Bruno signed in | Move Mota Engenharia to `Qualificado`, edit Doce Trigo's brief, take over Doce Trigo's conversation, retry the Nery run, and start ATD-0003 | Every action succeeds with feedback and is recorded with Bruno as the actor. |
| AC-014 · Agency isolation | FR-006, BR-001 | Caio signed in | Inspect the dashboard and lists; open `/crm/leads/lead_horizon_nery` and `/automations/runs/run_horizon_nery_docs`; call API-039, API-051 on `prop_horizon_pedal`, and API-063 on `run_horizon_nery_docs` | Only Maré data appears (2 leads, 1 customer). The detail routes show `Registro indisponível`. Each API call returns the same `404 RESOURCE_NOT_FOUND` body as a nonexistent ID. Signing in as Lia afterward shows Horizonte data unchanged. |
| AC-015 · Platform separation | FR-005, FR-038, BR-025, NFR-007 | Seed | Rafael opens `/dashboard`; Lia opens `/platform`; Rafael's session calls API-036; Rafael opens Horizonte's platform detail | Rafael is redirected to `/platform`. Lia sees `Acesso restrito`. API-036 returns `403 FORBIDDEN`. The detail shows registration, plan, status, and counts, with the privacy notice, and no conversation, lead, or proposal content. |

## Configuration

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-016 · Service catalog | FR-007 | Lia at `/settings/agency` | Create a service with no deliverable and a zero price; correct it; archive `Identidade visual`; in a fresh simulator contact, reach the service question; separately, in Brisa (one service), archive the only service | Invalid fields are flagged. The corrected service is listed `Ativo`. The archived service is absent from the assistant's numbered options. Brisa's archive returns `409 SERVICE_IN_USE`. |
| AC-017 · Assistant voice (Should) | FR-008, FR-011 | Lia at `/settings/agents` | Rename the assistant to `Lume`, choose tone `Formal`, save, then start a new simulator contact `Rita Campos` with `Quero um orçamento.` | The preview and the first reply start with `Olá, Rita. Sou Lume, assistente virtual da Agência Horizonte.` followed by `Perfeito. Farei algumas perguntas para entender sua necessidade.` |
| AC-018 · Brief configuration (Should) | FR-008, FR-017, BR-010 | Lia at `/settings/agents` | Enable `Público-alvo` as required, move it before `Objetivo`, add the required custom question `Qual é o principal concorrente?`, and save. Run SIM-01. Open Doce Trigo's brief. | SIM-01 asks `Quem é o público que você quer alcançar?` before the goal question and the custom question last, and completes in 8 steps. Doce Trigo's brief keeps its original fields, without the audience or custom question. Toggling `Necessidade` off or making it optional is not possible (API-022 returns `400`). |
| AC-019 · Inactive agents | FR-008, BR-006 | Lia at `/settings/agents` | Deactivate the commercial agent and send `Quero um orçamento de site.` from a new contact; reactivate it, deactivate the support agent, and send `Qual é o horário de atendimento?` as Marta | Both conversations move to `Aguardando humano`, with the handoff message and a `Atendimento humano solicitado` notification. No lead or support request is created. |
| AC-020 · Integrations and plan usage | FR-009, FR-010, FR-026, BR-006, BR-025 | Lia signed in | Open `/settings/plan`; disconnect WhatsApp; open `/simulator`; try to send an approved proposal through API-053 | `Plano e uso` shows `Profissional`, 3 of 5 users, and 8 of 200 conversations. After disconnecting, the simulator is disabled with the `Conecte o WhatsApp…` message, and API-053 returns `409 WHATSAPP_DISCONNECTED`. |

## WhatsApp simulator and commercial agent

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-021 · Lead captured on the first commercial message | FR-010, FR-011, FR-016, BR-009, BR-020 | Lia at `/simulator` | Start SIM-01 (step 1) | The reply begins `Oi, Nina! Eu sou a Iara, da Agência Horizonte.` and asks `Qual é o nome da sua empresa?` The results show `Lead cadastrado`. The lead appears in `Novo` with source `WhatsApp`, qualification `Pendente`, no owner, and an `Em coleta` brief with the need filled. Lia and Bruno each receive `Novo lead`. |
| AC-022 · Brief completion and proposal | FR-017, FR-018, FR-022, BR-010–BR-012, BR-017, BR-020 | AC-021 completed | Send the remaining SIM-01 steps, checking the lead's brief after step 3 | After step 3, the brief lists goal and budget as `Aguardando informação`. After step 6, the brief is `Completo`; the lead is `Qualificado` and then in stage `Proposta`; PROP-0009 v1 `Aguardando revisão` contains one `Tráfego pago` item at R$ 3.000,00 (mensal), the three service deliverables, 15-day validity, and the configured payment terms. Lia receives `Proposta para revisar`; Bruno does not. |
| AC-023 · Below-minimum budget | FR-018, FR-022, BR-011, BR-012 | Seed | Run SIM-05; then Bruno opens the lead and chooses `Qualificar manualmente` | SIM-05 completes in 5 steps, with `Gestão de redes sociais` prefilled from the first message. The lead stays in `Novo` as `Não qualificado`, with the explanatory alert and no proposal. After manual qualification, the lead is `Qualificado` by Bruno, PROP-0009 is generated, and the lead moves to `Proposta`. |
| AC-024 · Lead reuse and returning customers | FR-016, BR-009 | AC-022 completed | From Nina's thread, send `Também queria saber de identidade visual.`; as Marta (customer), send `Quero um orçamento para um site novo.` | Nina's message reuses her lead (result `Lead existente`), adds a timeline entry, gets the `Já registramos seu pedido…` reply, and the leads total is unchanged. Marta's message creates a new `Novo` lead linked to Estúdio Aroeira, with `Site institucional` prefilled. |
| AC-025 · Invalid option answers | FR-011, BR-008 | Lia at `/simulator` | New contact `Igor Paz`: `Quero contratar marketing.`, then company `Paz Café`, then `xyz` twice for the service question | After the first `xyz`, the assistant repeats the service question. After the second, the conversation is `Aguardando humano`, the handoff message is sent, and all users receive `Atendimento humano solicitado`. |
| AC-026 · Unrecognized messages | FR-011, BR-008 | Lia at `/simulator` | New contact A sends `abc`, then `2`; new contact B sends `abc` and then `def` | Contact A gets the three-option menu and then `Descreva sua solicitação ou informe o protocolo.` Contact B moves to `Aguardando humano` after the second message. |
| AC-027 · Simulator idempotency | FR-010, NFR-002 | SIM-01 at step 2 | Send API-034 twice with the same `client_message_id`; call API-035 with `expected_step: 1` and then `expected_step: 9` | The repeated message returns `200` with the original result and no duplicate messages or effects. `expected_step: 1` returns the current state unchanged. `expected_step: 9` returns `409 SCENARIO_STEP_CONFLICT`. |
| AC-028 · Deterministic replay | NFR-002 | Seed | Run SIM-01 to the end, record the transcript text, brief, and proposal content; reset; run it again | Message texts, brief answers, qualification, and proposal content are identical across both runs. |

## CRM

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-029 · Board and moves | FR-019, BR-017 | Bruno at `/crm/leads` | Read the column counts; using only the keyboard, open `Mover para…` on Mota Engenharia and choose `Qualificado`; call API-041 to move Linho to `won` | The counts are Novo 2, Qualificado 1, Proposta 2, Negociação 1, Ganho 3, and Perdido 1. `Ganho` is not offered in the menu. Mota moves to `Qualificado`, and focus returns to its card. The API returns `409 INVALID_STAGE_TRANSITION`. |
| AC-030 · Lose and reopen | FR-019, FR-020, BR-017 | Bruno at Alves Imóveis | Choose `Marcar como perdido` without a reason, then with `Sem orçamento`; then choose `Reabrir` | Without a reason, a field error appears and nothing changes. With a reason, the lead shows `Perdido · Sem orçamento`. Reopening moves it to `Novo`. The timeline lists both changes with Bruno and the time. |
| AC-031 · Manual lead | FR-019, BR-009 | Bruno at `/crm/leads` | Create `Rita Campos`, `+5500900000301`, `Ateliê Rosa`; then create another lead with phone `+5500900000108` | Rita appears in `Novo` with source `Manual` and an empty brief. The second attempt shows `Já existe um lead aberto para este telefone.` with `Abrir lead` (Mota Engenharia). |
| AC-032 · Lead detail | FR-020, FR-033 | Lia at Nery Advocacia | Inspect every tab | `Briefing` is complete. `Propostas` lists PROP-0005 v2 `Enviada`. `Documentos` shows `Nenhum documento organizado ainda.` `Linha do tempo` lists creation, qualification, generation, edit, approval, failed automation, sending, and negotiation, newest first. |
| AC-033 · Customers | FR-021 | Bruno at `/crm/customers` | Read the list, search `patio`, and open Clínica Vale Verde | The list has 3 customers. The accent-insensitive search finds Café Pátio. Vale Verde shows `Cliente desde` D-18, PROP-0004 `Aceita`, ATD-0003, its project, and its documents, with no edit or delete controls. |

## Proposals

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-034 · Edit creates a version | FR-023, FR-024, BR-013 | Lia at `/proposals` | Filter by `Aguardando revisão`, open PROP-0008, choose `Editar`, set the unit price to R$ 2.800,00, and save | The filter shows only PROP-0008. A version 2 is created, the status stays `Aguardando revisão`, the totals show R$ 2.800,00 per month, and the history has `Editada por Lia Martins`. Selecting v1 shows R$ 3.000,00 read-only, with the banner. |
| AC-035 · Agent adjustments | FR-024, BR-013, BR-020 | Lia at PROP-0008 v1 | Choose `Pedir ajustes ao agente` with a 10% discount and instructions, and wait | The status shows `Em ajuste` with the progress message. Within about 2 seconds, version 2 appears with a 10% discount (R$ 2.700,00 per month) and a change summary that quotes the instructions. Lia receives `Nova versão pronta`. |
| AC-036 · Stale version | FR-025, BR-013 | AC-034 completed | Call API-051 with `version: 1` | The API returns `409 VERSION_CONFLICT`. In the UI, a stale page shows `Esta proposta foi atualizada…` and reloads v2. |
| AC-037 · Rejection | FR-022, FR-025, BR-012, BR-014 | Lia at PROP-0008 | Choose `Rejeitar` with no reason, then with `Outro` and no note, then with `Valores precisam de revisão` | The first two attempts show field errors. The final one sets `Rejeitada` with the reason and no further actions. Pedal Urbano returns to `Qualificado`, and `Gerar proposta` on the lead creates PROP-0009 v1. |
| AC-038 · Approval starts document organization | FR-025, FR-029, BR-014, BR-018, BR-019 | Lia at PROP-0008 | Choose `Aprovar` and cancel; then approve; repeat API-051; separately (after a reset), deactivate `Organizar documentos da proposta` and approve | Cancelling changes nothing and restores focus. Approval shows `Aprovada por Lia Martins` and `Ver automação`. The run completes with files `briefing-pedal-urbano.pdf` and `proposta-pedal-urbano-v1.pdf` in `MarketingFlow/Agência Horizonte/Comercial/Pedal Urbano`. The repeat returns the same run ID with no new attempt. With the automation inactive, the approval succeeds, `automation_run` is `null`, and the page says no automation was started. |
| AC-039 · Sending | FR-026, BR-015 | AC-038 approved | Choose `Enviar ao cliente` and confirm | The status is `Enviada`, valid until D+15. Otávio's conversation has an assistant message with the chip `proposta-pedal-urbano-v1.pdf`. The lead stays in `Proposta`. |
| AC-040 · Acceptance through WhatsApp | FR-021, FR-027, FR-029, FR-034, FR-036, BR-016, BR-023, BR-024 | Seed | Run SIM-06 | PROP-0007 is `Aceita`, and Ateliê Linho is `Ganho`. Customer Ateliê Linho appears (since D0). A `Estruturar pasta do cliente` run succeeds. A project with `Reunião de kickoff` (D+2), `Calendário editorial` (D+7), and `Primeiros posts para aprovação` (D+12) is created. A receivable `Primeira cobrança — Ateliê Linho` of R$ 2.500,00 is due at D+10. Lia receives `Proposta aceita`. |
| AC-041 · Negotiation and refusal | FR-027, BR-013, BR-016 | AC-039 completed | As Otávio, send `Achei o valor alto, tem desconto?`; Lia chooses `Criar nova versão` with a 10% discount, approves, and sends v2; Otávio sends `Não vamos seguir agora.` | After the first message, the lead is in `Negociação`, the conversation is `Aguardando humano`, and Lia receives `Cliente pediu negociação`. The new version returns the proposal to `Aguardando revisão` (event `Reaberta`). Sending v2 returns the conversation to `Com o agente`. After the refusal, PROP-0008 is `Recusada`, and the lead is `Perdido · Recusado pelo cliente` with the message as the note. |
| AC-042 · Expiration | FR-027, BR-013, BR-016 | Seed | Move the clock to D+6 and open `/proposals` | PROP-0005 is `Expirada`. Lia has exactly one `Proposta expirada` notification. Nery Advocacia stays in `Negociação`. `Criar nova versão` is available. Reloading creates no second notification. |
| AC-043 · Manual response | FR-027, BR-002, BR-016 | Seed | Bruno calls API-054 on PROP-0005; Lia chooses `Registrar resposta` → `Aceita` | Bruno gets `403 FORBIDDEN`. Lia's action produces the same effects as AC-040 for Nery Advocacia (customer, run, project from the brand template, and a receivable of R$ 4.950,00 at D+10), and the event records `Registrada por Lia Martins`. |

## Support and human service

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-044 · FAQ answer | FR-011, FR-012, BR-022 | Seed | Run SIM-02 | The assistant answers `Nosso atendimento funciona de segunda a sexta, das 9h às 18h.` ATD-0004 exists as `Resolvida pelo agente` for Estúdio Aroeira. No lead or notification is created. |
| AC-045 · New request and tracking | FR-012, BR-022 | Seed | Run SIM-03 | Step 1 replies `Registrei sua solicitação ATD-0004. Nossa equipe retorna em até 1 dia útil.` ATD-0004 is `Alteração` and `Aberta`, and Lia and Bruno receive `Nova solicitação`. Step 2 lists `ATD-0002 … Em andamento` and `ATD-0004 … Aberta`. |
| AC-046 · Resolve and reopen | FR-013, BR-022 | Bruno at ATD-0003 | Choose `Iniciar atendimento`; choose `Concluir` with an empty note, then with `Formulário corrigido e testado.`; then `Reabrir` | ATD-0003 is `Em andamento`, assigned to Bruno. The empty note is refused. After completion, the status is `Resolvida`, and Helena's conversation has `Sua solicitação ATD-0003 foi concluída: Formulário corrigido e testado.` After reopening, the status is `Aberta`. The history lists each change with the actor. |
| AC-047 · Take over and return (Should) | FR-014, BR-007 | Bruno at Doce Trigo's conversation (`Aguardando humano`) | Choose `Assumir conversa`, send `Oi, Carla! Sou o Bruno, posso ajudar.`; in the simulator, Carla replies `Quero um site.`; Bruno chooses `Devolver ao agente` | A system message records the takeover, and the mode is `Com Bruno Teles`. The simulator shows Bruno's message labeled with his name. The assistant does not reply to Carla's message. After the return, the assistant asks `Qual destes serviços você procura?` with the numbered list, and the mode is `Com o agente`. |
| AC-048 · Takeover conflict (Should) | FR-014, BR-007 | Bruno holds Doce Trigo's conversation | Lia opens it and chooses `Assumir mesmo assim` (confirm); Bruno sends a message from his stale page | Lia becomes the assignee. Bruno's send returns `409 CONVERSATION_NOT_ASSIGNED`; his text is kept, and the page shows `Esta conversa foi assumida por outra pessoa.` |
| AC-049 · Conversation list | FR-015 | Bruno at `/conversations` | Filter `Aguardando humano`; search `0110`; turn on `Atribuídas a mim` with no assignments; clear the filters | The filter shows only Doce Trigo. The search finds Doce Trigo by phone digits. `Atribuídas a mim` shows the no-results state with `Limpar filtros`. Clearing restores 10 conversations ordered by latest activity. |

## Automations

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-050 · Activation and folder pattern | FR-028, BR-018, BR-019 | Lia at `/automations` | Create a manual lead with `create_lead_folder` inactive; activate it, change the pattern to `Leads/{ano}/{empresa}`, check the preview, and create the lead `Rita Campos / Ateliê Rosa` | The first lead creates no run. The preview reads `MarketingFlow/Agência Horizonte/Leads/{current year}/Ateliê Rosa`. The second lead produces a succeeded run with that folder. As Bruno, the switch and the pattern form are not available. |
| AC-051 · Run lifecycle | FR-029, NFR-002 | AC-038 approval just confirmed | Open the run immediately, reload while it is `Na fila`, and wait | The run shows `Na fila`, then `Em execução`, then `Concluída`, with every step `Concluída`. After the reload, it still settles exactly once, with one attempt and one `Automação concluída` notification. |
| AC-052 · Failure and retry | FR-009, FR-030, BR-018, BR-020 | Lia turned on `Simular indisponibilidade` | Approve PROP-0008; open the run from `Falha na automação`; retry with the switch still on; turn it off; retry; send another retry immediately through the API | Attempt 1 is `Falhou` at `Acessar armazenamento` with `O armazenamento simulado estava indisponível.`; the other steps are `Não executada`, and there is no output. Lia and Bruno are notified. Attempt 2 fails again. Attempt 3 succeeds with the output. The immediate retry returns `409 RETRY_NOT_ALLOWED`. The run ID never changes, and all attempts remain listed. |
| AC-053 · Seeded failure recovery | FR-030, FR-035 | Bruno signed in | Open the run from the dashboard `Pendências` and choose `Tentar novamente` | Attempt 2 succeeds with `briefing-nery-advocacia.pdf` and `proposta-nery-advocacia-v2.pdf`. The files appear on Nery's lead `Documentos` tab. The failed-run pending item disappears. |

## Notifications, dashboard, and history

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-054 · Per-user notifications | FR-031, BR-020 | Seed | Compare the badges for Lia and Bruno; as Lia, open `Proposta para revisar` from the bell; approve PROP-0008 and reopen that notification; open a `Falha na automação` notification; choose `Marcar todas como lidas` | Lia's badge shows 4 and Bruno's 3, with the items listed in the [operations fixture](mock-contracts.md#horizonte-operations). Opening a notification marks it read, decreases the badge, and opens PROP-0008 with focus on its heading. After approval, the same notification opens the approved proposal. The failure notification opens the run with the referenced attempt highlighted. Afterward, the badge shows none. |
| AC-055 · Seed dashboard values | FR-032, BR-021 | Lia at `/dashboard` | Select each period | Every KPI and comparison matches the [expected dashboard table](mock-contracts.md#expected-horizonte-dashboard-at-d0). The funnel shows Novo 2 · Qualificado 1 · Proposta 2 · Negociação 1 · Ganho 3 · Perdido 1. For 30 days, runs by result show 3 succeeded and 1 failed. |
| AC-056 · Dashboard after activity | FR-032, BR-021 | AC-022 completed | Return to `/dashboard` (30 days) and select `Novos leads`, then `Propostas aguardando revisão` | `Novos leads` shows 8 and `Propostas aguardando revisão` shows 2. The KPIs open the leads list and the proposals list filtered by `Aguardando revisão`. |
| AC-057 · Pending items and activity | FR-032, FR-033 | Seed | Read `Pendências` and `Atividade recente`, and follow each pending item | The pending list shows, in order: the Nery run failure, PROP-0008, Doce Trigo, ATD-0003. Each opens its record. The activity list shows at most 10 events, newest first, each linked. |
| AC-058 · Empty dashboard | FR-032 | AC-004 completed | Inspect `/dashboard` for every period | All KPIs are `0`, charts show `Sem dados no período`, `Pendências` shows `Nada pendente por aqui.`, and `Comece pelo simulador` links to `/simulator`. |
| AC-059 · History | FR-015, FR-033 | AC-047 and AC-041 completed | Open Doce Trigo's conversation, PROP-0008, and the run from AC-052 | The transcript distinguishes `Contato`, `Assistente Iara`, `Bruno Teles`, and system messages, each with a time. PROP-0008 lists every version with its author and summary, and the decision history in order. The run lists every attempt with its steps and times. |

## Projects and administrative (Should)

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-060 · Tasks and overdue | FR-034, BR-023 | Bruno at Clínica Vale Verde's project | Read the tasks; set `Wireframes` to `Concluída`; complete the remaining tasks; add a new task | `Wireframes` first shows `Atrasada há 8 dias`, and Bruno has a `Tarefa atrasada` notification. Completing it removes the overdue badge. Completing everything shows `Concluído`. Adding a task returns the project to `Em andamento`. |
| AC-061 · Inactive projects or administrative agent | FR-008, FR-034, FR-036, BR-016 | Lia deactivated the projects agent and the administrative agent | Run SIM-06 | The acceptance, customer, and folder run happen as in AC-040, but no project and no receivable are created. |
| AC-062 · Documents | FR-035, BR-024 | Lia at `/administrative/documents` | Filter `Comercial`; register `contrato-cafe-patio.pdf` for Café Pátio, expiring at D+365; as Bruno, call API-072 without filters | The filter shows the 10 seeded commercial files. The new document is categorized `Contratos` automatically and appears on Café Pátio's `Documentos` tab. Bruno's call returns `403 FORBIDDEN`. |
| AC-063 · Financial control | FR-036, BR-024 | Lia at `/administrative/financial` | Read the statuses; mark Café Pátio's entry as paid; add a payable `Licença de design` of R$ 150,00 due D+2 | Café Pátio's entry shows `Vencido`, and Aroeira's `A vencer`. After payment, Café Pátio shows `Pago em {D0}`, and the summary moves R$ 3.000,00 from overdue to received. The new payable triggers one `Vencimento próximo` notification for Lia on the next request. |

## Platform (Should)

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-064 · Overview and list | FR-037 | Rafael at `/platform` | Read the cards; open `Agências` and filter `Suspensa` | The cards show 2 active agencies, 1 in onboarding, and 1 suspended. `Agências acima do limite` is empty. The filtered list shows only Agência Farol, with plan `Essencial`. |
| AC-065 · Plan change and limits | FR-038, BR-004, BR-025 | Rafael at Horizonte's detail | Change the plan to `Teste gratuito`; sign in as Lia; open `Plano e uso`, try to invite someone, and send a message as a new contact in the simulator | Horizonte appears in `Agências acima do limite` (3 of 2 users, 8 of 5 conversations). Lia sees the over-limit warning. The invitation is refused with `409 PLAN_USER_LIMIT_REACHED`. The simulator message still works. |
| AC-066 · Suspend and reactivate | FR-038, BR-005 | Caio signed in in one tab; Rafael in another | Rafael suspends Maré with no reason, then with `Inadimplência (simulação).`; Caio acts; Caio signs in again; Rafael reactivates; Caio signs in | Without a reason, the suspension is refused. After suspension, Caio's next request ends his session with `O acesso desta agência está suspenso.`, and sign-in is blocked. After reactivation, Caio enters normally. The status history lists both changes with Rafael and the reason. |

## Cross-cutting quality

| ID · check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-067 · Persistence and reset | FR-039, BR-026, NFR-001 | Lia completed AC-022 | Reload; open a new tab on `/crm/leads`; choose `Restaurar demonstração` and confirm | After the reload and in the new tab, Lia is still signed in, and Nina Costa is present. The reset ends both sessions; the tabs go to `/login` with `Dados da demonstração restaurados.` Signing in again shows the seed (no Nina Costa, PROP-0008 pending). |
| AC-068 · Failed read recovery | NFR-006 | A SIM-11 fault on the first API-027 and API-039 calls | Open `/dashboard`, then a lead, and choose `Tentar novamente` on each | Loading is announced; each page shows an error with retry and no zero or empty placeholders. The retry shows the correct data. |
| AC-069 · Lost response after commit | NFR-002, BR-014, FR-010 | A SIM-11 fault that drops the response of API-051 (PROP-0008) and of one API-034 message | Repeat each action from the UI | PROP-0008 is shown as approved with a single run. The message appears once, with a single set of effects. No notifications are duplicated. |
| AC-070 · List contracts | NFR-008 | Lia's session | Call API-036 with `stage=new&page_size=1`, then `page=99`; call with `page_size=0`, `stage=foo`, `color=red`, and `page=1&page=2` | The first returns 1 item with `total: 2` and the effective parameters. `page=99` returns `items: []` with the same total. Each invalid request returns `400 INVALID_INPUT` in the standard envelope. |
| AC-071 · Keyboard and accessibility | NFR-003 | Desktop viewport | Using only the keyboard: navigate the sidebar, open the bell, move a lead with `Mover para…`, approve a proposal through the dialog, retry a run, and read a chart's table alternative | Every action is reachable, with visible focus. Dialogs trap focus, start on `Cancelar`, close with Escape, and return focus to the trigger. Statuses have text. Charts have a summary and a table. An automated accessibility scan reports no critical violations on the main pages. |
| AC-072 · Narrow screens | NFR-004 | A 360 px wide viewport | Complete J-05 through J-07 and open the dashboard, CRM, conversation, and run detail | The menu opens as a drawer; the CRM defaults to the list view; the side panels stack below; primary actions are reachable without horizontal page scrolling; tables scroll inside their own region. |
| AC-073 · Language and formats | NFR-005 | Any agency page | Inspect the labels, messages, money, dates, and times | All interface text is in Brazilian Portuguese; money is shown as `R$ 3.000,00`, dates as `dd/mm/aaaa`, and times in America/Sao_Paulo. |
| AC-074 · Simulation boundary and privacy | NFR-001, NFR-007 | Network monitoring is on | Complete J-05 through J-08 and J-11 | No request leaves the local origin. The simulator, integrations, and automation outputs show `Simulação`. List views mask phones. No API response or stored session contains a password. |
| AC-075 · Write validation | FR-024, NFR-006 | Lia editing PROP-0008; Lia creating a financial entry | Remove all items, set a price of 0 and a discount of 40%; save a financial entry with no amount | Each field shows its error, nothing is saved, and the input is preserved. |

## Traceability matrix

Pages refer to the [route catalog](navigation-flow.md#page-and-route-catalog), journeys to the [priority journeys](navigation-flow.md#priority-journeys), and contracts to the [endpoint catalog](mock-contracts.md#endpoint-catalog).

| Item | Pages | Journeys | Mock contracts | Acceptance |
| --- | --- | --- | --- | --- |
| FR-001 | `/register`, `/onboarding` | J-01 | API-001 | AC-001, AC-002, AC-003 |
| FR-002 | `/login`, shells | J-02 | API-002–API-004 | AC-005, AC-006, AC-007, AC-008 |
| FR-003 | `/onboarding` | J-01 | API-008–API-011 | AC-004, AC-005 |
| FR-004 | `/settings/team`, `/invitations/:token` | J-03 | API-005, API-006, API-015–API-019 | AC-009, AC-010, AC-011 |
| FR-005 | All private routes | J-02 | Shared conventions (`403`) | AC-006, AC-012, AC-013, AC-015 |
| FR-006 | All private routes | J-02 | Shared conventions (scope) | AC-014 |
| FR-007 | `/settings/agency`, `/onboarding` | J-01, J-04 | API-008, API-009, API-012–API-014 | AC-004, AC-016 |
| FR-008 | `/settings/agents`, `/onboarding` | J-04 | API-020–API-022 | AC-017, AC-018, AC-019, AC-061 |
| FR-009 | `/settings/integrations`, `/settings/plan` | J-01, J-11 | API-023–API-026 | AC-004, AC-020, AC-052 |
| FR-010 | `/simulator` | J-05, J-08 | API-033–API-035 | AC-020, AC-021, AC-027, AC-069 |
| FR-011 | `/simulator`, `/conversations/:id` | J-05, J-08 | API-034 | AC-017, AC-021, AC-025, AC-026, AC-044 |
| FR-012 | `/simulator`, `/support-requests` | J-08 | API-034, API-055 | AC-044, AC-045 |
| FR-013 | `/support-requests/*` | J-08 | API-055–API-057 | AC-046 |
| FR-014 | `/conversations/:id` | J-09 | API-030–API-032 | AC-047, AC-048 |
| FR-015 | `/conversations/*` | J-09, J-12 | API-028, API-029 | AC-049, AC-059 |
| FR-016 | `/simulator`, `/crm/leads` | J-05 | API-034, API-036 | AC-021, AC-024 |
| FR-017 | `/conversations/:id`, `/crm/leads/:id` | J-05 | API-034, API-043 | AC-018, AC-022 |
| FR-018 | `/crm/leads/:id` | J-05 | API-034, API-042 | AC-022, AC-023 |
| FR-019 | `/crm/leads` | J-10 | API-036–API-038, API-040, API-041 | AC-029, AC-030, AC-031 |
| FR-020 | `/crm/leads/:id` | J-10 | API-039 | AC-030, AC-032 |
| FR-021 | `/crm/customers/*` | J-07 | API-045, API-046 | AC-033, AC-040 |
| FR-022 | `/proposals/:id`, `/crm/leads/:id` | J-05 | API-034, API-044, API-048 | AC-022, AC-023, AC-037 |
| FR-023 | `/proposals` | J-06 | API-047 | AC-034 |
| FR-024 | `/proposals/:id` | J-06 | API-048–API-050 | AC-034, AC-035, AC-075 |
| FR-025 | `/proposals/:id` | J-06 | API-051, API-052 | AC-036, AC-037, AC-038 |
| FR-026 | `/proposals/:id`, `/conversations/:id` | J-07 | API-053 | AC-020, AC-039 |
| FR-027 | `/simulator`, `/proposals/:id` | J-07 | API-034, API-054 | AC-040, AC-041, AC-042, AC-043 |
| FR-028 | `/automations`, `/automations/:id` | J-11 | API-058–API-060 | AC-050 |
| FR-029 | `/automations/runs/:id` | J-06, J-11 | API-051, API-062 | AC-038, AC-040, AC-051 |
| FR-030 | `/automations/runs/*` | J-11 | API-061–API-063 | AC-052, AC-053 |
| FR-031 | Bell, `/notifications` | J-12 | API-064–API-067 | AC-054 |
| FR-032 | `/dashboard` | J-12 | API-027 | AC-055, AC-056, AC-057, AC-058 |
| FR-033 | Conversation, lead, proposal, and run details | J-12 | API-029, API-039, API-048, API-062 | AC-032, AC-057, AC-059 |
| FR-034 | `/projects/*` | J-13 | API-068–API-071 | AC-040, AC-060, AC-061 |
| FR-035 | `/administrative/documents` | J-14 | API-072, API-073 | AC-053, AC-062 |
| FR-036 | `/administrative/financial` | J-14 | API-074–API-077 | AC-040, AC-061, AC-063 |
| FR-037 | `/platform`, `/platform/agencies`, `/platform/plans` | J-15 | API-078, API-079, API-084 | AC-064 |
| FR-038 | `/platform/agencies/:id` | J-15 | API-080–API-083 | AC-015, AC-065, AC-066 |
| FR-039 | User menu, `/login` | J-16 | API-007 | AC-067 |
| NFR-001 | All | All | All; SIM-01–SIM-11 | AC-067, AC-074 |
| NFR-002 | `/simulator`, run detail | J-05, J-11 | API-034, API-035, API-051, API-063 | AC-027, AC-028, AC-051, AC-069 |
| NFR-003 | All | All | — | AC-071 |
| NFR-004 | All | All | — | AC-072 |
| NFR-005 | All | All | Enumerations and labels | AC-073 |
| NFR-006 | All | All | Error envelope | AC-002, AC-068, AC-075 |
| NFR-007 | Lists, platform detail | J-15 | API-002, API-080 | AC-015, AC-074 |
| NFR-008 | All | All | Shared conventions, pagination | AC-070 |
| BR-001 | Public forms, private routes | J-01, J-02 | API-001, shared scope | AC-001, AC-003, AC-014 |
| BR-002 | Private routes | J-02, J-03 | Shared `403`, API-016 | AC-011, AC-012, AC-013, AC-043 |
| BR-003 | `/onboarding` | J-01 | API-010, API-011 | AC-004, AC-005 |
| BR-004 | `/settings/team`, `/invitations/:token` | J-03 | API-005, API-006, API-018 | AC-009, AC-010, AC-065 |
| BR-005 | `/login`, platform detail | J-02, J-15 | API-002, API-082, API-083 | AC-007, AC-066 |
| BR-006 | `/simulator`, `/settings/*` | J-04, J-05 | API-022, API-024, API-034 | AC-019, AC-020 |
| BR-007 | `/conversations/:id` | J-09 | API-030–API-032 | AC-047, AC-048 |
| BR-008 | `/simulator` | J-05, J-08 | API-034 | AC-025, AC-026 |
| BR-009 | `/simulator`, `/crm/leads` | J-05, J-10 | API-034, API-038 | AC-021, AC-024, AC-031 |
| BR-010 | `/settings/agents`, brief panels | J-04, J-05 | API-022, API-034, API-043 | AC-018, AC-022 |
| BR-011 | `/crm/leads/:id` | J-05 | API-034, API-042 | AC-022, AC-023 |
| BR-012 | `/proposals/:id`, lead | J-05 | API-034, API-044 | AC-022, AC-023, AC-037 |
| BR-013 | `/proposals/:id` | J-06, J-07 | API-049–API-054 | AC-034, AC-035, AC-036, AC-041, AC-042 |
| BR-014 | `/proposals/:id` | J-06 | API-051, API-052 | AC-037, AC-038, AC-069 |
| BR-015 | `/proposals/:id`, conversation | J-07 | API-053 | AC-039 |
| BR-016 | `/simulator`, `/proposals/:id` | J-07 | API-034, API-054 | AC-040, AC-041, AC-042, AC-043, AC-061 |
| BR-017 | `/crm/leads` | J-10 | API-041 | AC-029, AC-030 |
| BR-018 | `/automations/*` | J-11 | API-060, API-063 | AC-038, AC-050, AC-052 |
| BR-019 | Run detail, documents | J-11 | API-060, API-062 | AC-038, AC-050 |
| BR-020 | Bell, `/notifications` | J-12 | API-064 | AC-021, AC-022, AC-052, AC-054 |
| BR-021 | `/dashboard` | J-12 | API-027 | AC-055, AC-056 |
| BR-022 | `/support-requests/*`, `/simulator` | J-08 | API-034, API-057 | AC-044, AC-045, AC-046 |
| BR-023 | `/projects/*` | J-13 | API-069, API-071 | AC-040, AC-060 |
| BR-024 | `/administrative/*` | J-14 | API-072–API-077 | AC-040, AC-062, AC-063 |
| BR-025 | `/settings/plan`, `/platform/*` | J-15 | API-026, API-081 | AC-015, AC-020, AC-065 |
| BR-026 | User menu, `/login` | J-16 | API-007 | AC-067 |

## Sign-off checklist

- [ ] An agency representative completes every Must journey (J-01, J-02, J-05–J-08, J-10–J-12, J-16) with the fixtures and without help.
- [ ] The Should journeys (J-03, J-04, J-09, J-13–J-15) are demonstrated, or their deviations are approved and recorded.
- [ ] The client confirms or corrects assumptions AS-01 to AS-16, and the corrections are reflected in the documents.
- [ ] The role, isolation, and platform boundaries behave as specified (AC-012 to AC-015).
- [ ] The proposal lifecycle, automation failure and recovery, and the dashboard numbers match the fixtures (AC-034 to AC-043, AC-050 to AC-057).
- [ ] Accessibility, responsiveness, language, and simulation-boundary checks pass (AC-071 to AC-074).

## Definition of Done

- Every Must criterion passes, and every Should criterion passes or has an approved deviation recorded in the affected document.
- Routes, screen states, contracts, fixtures, and labels match the source-of-truth documents. Any change made during implementation is reflected in those documents.
- TypeScript, lint, production build, and the relevant Playwright tests pass at desktop and mobile widths. Seeded values are verified with the browser clock fixed at D0.
- No external network dependency, real credential, or real personal data is present. Production decisions PD-01 to PD-08 remain tracked separately from prototype sign-off.
