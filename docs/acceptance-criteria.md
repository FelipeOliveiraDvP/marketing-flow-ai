# MarketingFlow AI acceptance criteria

## Validation scope

Validate the [PRD](prd.md) through the [priority journeys](navigation-flow.md#priority-journeys) using only the [fictional fixtures and mock API](mock-contracts.md). Use a fresh independent tab to establish a clean seed, except in tests for reload, persistence, or agency switching. UI checks use the target prototype routes; API checks use the same local mock and demo session. The table defines checks for the future prototype, rather than results from running the bundled demo.

## Agency access and recovery

| ID / check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-001 · New agency | FR-001, FR-002, FR-009, BR-001 | A visitor at `/register` with a unique fictional email | They submit valid agency and account details | The dashboard opens in the new agency session. Its four counts are zero and it has no recent activity. |
| AC-002 · Registration fields | FR-001, BR-001 | The registration form | They omit a required field, use an invalid email, or enter a password shorter than eight characters | The form identifies the affected fields, keeps the entered values, and does not create an account. Sending the invalid data directly to API-01 returns `400 INVALID_INPUT`; sending an unknown key also returns `400`. |
| AC-003 · Duplicate registration | FR-001, BR-001 | The Horizonte sample account exists | A visitor tries to register with ` HORIZONTE@example.test ` | The request returns `409 EMAIL_ALREADY_EXISTS` with an email error. The form keeps the input and offers sign-in; the original workspace is unchanged. |
| AC-004 · Session lifecycle | FR-002, BR-001, NFR-001 | A visitor tries to open `/dashboard` or a valid private detail link | They sign in, reload, sign out, and revisit the private link | The first visit redirects to `Entrar`; sign-in opens `Painel` and reload retains the agency session. `Sair` returns to sign-in; the next private visit requires credentials, and the old demo key gives `401 INVALID_SESSION`. |
| AC-005 · Incorrect credentials | FR-002, BR-001 | A visitor enters a valid-looking fixture email and a wrong password | They submit, then correct the password and submit again | First submission returns `401 INVALID_CREDENTIALS` with general feedback. The second opens the account's workspace. |
| AC-006 · Agency isolation | FR-002, FR-007, FR-011, BR-001 | Horizonte has a pending proposal and a separate run; their IDs are known within the test | Sign out, enter Maré in the same tab, and open the detail links and call the other agency's read and action endpoints | Lists and counts show only Maré data. Foreign details are unavailable and the reads, approval, and retry return the same `404 RESOURCE_NOT_FOUND` as unknown IDs. Returning to Horizonte shows its records unchanged. |
| AC-007 · Page and session recovery | FR-002, FR-011, BR-001 | A signed-in account | They open an unknown path or a missing detail; separately, a private request reports an invalid demo session | The unknown path offers `Voltar ao início`; the missing record offers its parent list. The invalid session clears the workspace view and redirects to sign-in. |
| AC-008 · Tab persistence and reset | FR-001, FR-002, FR-011, NFR-001 | A newly registered agency has started a conversation | Reload, sign out and re-enter in the same tab, then open a fresh independent tab | The original tab retains the agency and the conversation. The independent tab starts signed out from seed; the newly registered account is absent there. |

## WhatsApp, qualification, briefing, and draft

| ID / check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-009 · Commercial intake starts before CRM capture | FR-003, FR-004, FR-011, BR-002 | A signed-in workspace before SIM-01 | Start `Captação comercial` | Conversation detail shows the two scripted messages and `Aguardando informações`. There is no lead, brief, proposal, or run for that conversation. |
| AC-010 · Lead and partial brief | FR-004, FR-005, FR-011, BR-002, BR-003 | SIM-01 at step 1 | Advance once, then leave and reopen through the CRM lead link | Nina Costa appears once in the lead list. The linked conversation shows the commercial need and the incomplete brief, identifies missing service and goal, and has no proposal yet. |
| AC-011 · Complete brief generates a draft | FR-005, FR-006, FR-010, BR-003, BR-007 | SIM-01 with an incomplete brief | Advance to the final exchange and reopen the conversation | The brief has need, service and goal; the missing optional timing does not prevent completion. One proposal with scope, deliverables and undefined commercial terms is `Aguardando aprovação`; one review event appears and no run or external send occurs. |
| AC-012 · Duplicate lead and message prevention | FR-003, FR-004, FR-006, BR-002, BR-003, BR-007 | SIM-01 is complete | Replay its start or an already committed step; then advance SIM-03 until Nina states her need | The original scenario resumes without duplicate messages, drafts, or review events. SIM-03 is a different conversation linked to the same lead ID, and the CRM still counts one lead. |
| AC-013 · Support request progression | FR-003, FR-011, BR-002 | A signed-in workspace starts SIM-02 | Observe acknowledgement, advance to the answer, then reopen history | Status changes from `Aguardando resposta` to `Respondida`; request, acknowledgement, and answer remain visible. The conversation has no lead, brief or proposal, and the dashboard's lead and run totals are unchanged. |

## Approval, automation, and history

| ID / check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-014 · Cancel approval | FR-007, FR-008, BR-004 | A proposal is awaiting approval | Open approval confirmation and cancel or press Escape | The proposal is still pending, no run is created, and focus returns to the approval control. |
| AC-015 · Approve once | FR-007, FR-008, BR-004 | The workspace contains a pending draft from SIM-01 | Confirm approval, then repeat the same API-09 action | The draft shows `Aprovada` with the account and time; its automation link points to one run. The repeat returns the same run ID without starting another attempt or sending the proposal. |
| AC-016 · Folder and documents succeed | FR-008, FR-010, FR-011, BR-005, BR-007 | An approved SIM-01 draft | Observe the queued state and open the settled automation | The run moves from `Na fila` to `Concluída`, with one attempt, a simulated folder path, and both `briefing.txt` and `proposta-preliminar.txt`. One success notification links to it; no real file is created. |
| AC-017 · Folder creation fails | FR-008, FR-010, FR-011, BR-005, BR-007 | An approved SIM-03 draft | Observe the first automation result and open the failure notification | The linked run shows `Falhou`, one failure reason, no output, and a retry action. The proposal remains approved. |
| AC-018 · Retry the same process | FR-008, FR-011, BR-005, BR-006, BR-007 | The SIM-03 run has failed once | Choose `Tentar novamente`; send another immediate retry for that same run and observe the eventual result | The run keeps its ID, transitions through a queued second attempt to success, and retains the first failure. The repeated retry returns `409 RETRY_NOT_ALLOWED`, there is no third attempt, and the run count does not increase. Both outcome events remain accessible. |
| AC-019 · Resume a queued run after refresh | FR-008, FR-010, FR-011, NFR-001, BR-004, BR-005, BR-007 | A run is queued | Reload its detail in the same tab and allow the simulated attempt to settle | The original run and attempt resolve once; reloading again preserves that attempt and a single outcome notification. |

## Monitoring, interface states, and mock behavior

| ID / check | Requirements and rules | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-020 · Dashboard totals match the workspace | FR-004, FR-008, FR-009, BR-006 | A fresh Horizonte workspace | Inspect the dashboard, complete SIM-01, then approve and revisit the dashboard | Initially counts are 0 leads, 1 client, 0 pending proposals and 0 runs. After draft: 1 lead, 1 client, 1 pending proposal and 0 runs. After approval: 1 lead, 1 client, 0 pending proposals and 1 run. CRM links open the correct lists, and the automation link opens the history. |
| AC-021 · Search, filter, and empty states | FR-004, FR-009, FR-011, BR-006 | A new workspace and the Horizonte fixture with SIM-02 activity and one successful SIM-01 run | Inspect empty lists, search `ESTUDIO` in `Clientes`, use incompatible conversation search and purpose, and filter for failed automations | The new workspace has explicit empty messages. The accent-insensitive search finds Estúdio Aroeira. No-match states offer to clear the filter or search, reset to the first page, and preserve the selected CRM kind. |
| AC-022 · Notifications are traceable | FR-007, FR-010, FR-011, BR-007 | A draft review event and subsequent outcome events exist | Open the dashboard activity and full notification list, then follow each kind of link | Newest events appear first; dashboard activity uses the same latest events, up to five. Review opens the proposal section with focus on its heading; automation events open a run with the corresponding attempt in history. An old review event opens the current approved proposal after approval. |
| AC-023 · List contracts and validation | FR-004, FR-009–FR-011, BR-001, BR-006 | A scoped session and several conversations of known purposes | Call list requests with a valid filter and `page_size=1`, request a page beyond the results, and send an unknown, repeated, or invalid list parameter | The valid results use documented ordering, return effective parameters and the filtered total, and the out-of-range results have an empty `items` array with the same total. Invalid parameters return `400 INVALID_INPUT` in the standard envelope. |
| AC-024 · Failed read recovers | FR-009, FR-011, NFR-001, NFR-002 | An initial dashboard or history request is delayed and then fails via SIM-05 | Open the screen and retry after normal responses resume | Loading is announced, then the error and retry are visible without false zero/empty data. Retry shows the correct workspace snapshot. |
| AC-025 · Uncertain write keeps consistent state | FR-003, FR-006–FR-008, BR-003–BR-005 | Prepare a scenario advance and, separately, a pending approval under SIM-05 | Fail the advance before commit and retry; lose an approval response after commit and refresh or repeat | The failed advance leaves the last exchange visible; retry appends one new exchange. The approval is recovered as approved with one run only. Neither case duplicates messages, proposals, notifications, or automation attempts. |
| AC-026 · Keyboard and narrow-screen usability | FR-002, FR-007, NFR-002 | The product is open at desktop and mobile widths | Use keyboard to navigate, operate the menu and approval dialog, and inspect details without pointer input | Private destinations, detail links and actions are reachable. Dismissing an overlay restores focus, current statuses and errors have text, and critical content and actions remain usable on the narrow viewport. |
| AC-027 · Language and simulation boundary | FR-003, FR-008, NFR-001, NFR-003 | The prototype is loaded with local fixtures and external services unavailable | Complete commercial, support, and automation scenarios | Forms, feedback and scenario output are in Brazilian Portuguese. Messaging and folder work are labelled as simulated and the journeys complete using only local mock operations. |

## Traceability matrix

See the [route catalog](navigation-flow.md#route-catalog) for exact URLs and the [endpoint catalog](mock-contracts.md#endpoint-catalog) for paths and payloads.

| Requirement or rule | Pages | Journeys | Mock contracts | Acceptance |
| --- | --- | --- | --- | --- |
| FR-001 | Registration, dashboard | J-01 | API-01, API-03 | AC-001, AC-002, AC-003, AC-008 |
| FR-002 | Sign-in, registration, private shell and detail recovery | J-01 | API-02; scoped conventions | AC-001, AC-004, AC-005, AC-006, AC-007, AC-008, AC-026 |
| FR-003 | Conversations, conversation detail | J-02, J-04 | API-04, API-05, API-06, API-07 | AC-009, AC-012, AC-013, AC-025, AC-027 |
| FR-004 | Conversation detail, CRM, dashboard | J-02, J-05 | API-06, API-07, API-08, API-03 | AC-009, AC-010, AC-012, AC-020, AC-021, AC-023 |
| FR-005 | Conversation detail | J-02 | API-06, API-07 | AC-010, AC-011 |
| FR-006 | Conversation detail | J-02, J-03 | API-06, API-07 | AC-011, AC-012, AC-025 |
| FR-007 | Conversation detail, notifications | J-03 | API-06, API-09, API-13 | AC-006, AC-014, AC-015, AC-022, AC-025, AC-026 |
| FR-008 | Conversation detail, automations, automation detail | J-03 | API-09, API-10, API-11, API-12 | AC-014, AC-015, AC-016, AC-017, AC-018, AC-019, AC-020, AC-025, AC-027 |
| FR-009 | Dashboard, CRM, automations | J-05 | API-03, API-08, API-10 | AC-001, AC-020, AC-021, AC-023, AC-024 |
| FR-010 | Notifications, dashboard, linked details | J-02, J-03, J-05 | API-03, API-07, API-11, API-13 | AC-011, AC-016, AC-017, AC-019, AC-022, AC-023 |
| FR-011 | Conversations, automations, linked details | J-02, J-03, J-04, J-05 | API-04, API-06, API-10, API-11 | AC-006, AC-007, AC-008, AC-009, AC-010, AC-013, AC-016, AC-017, AC-018, AC-019, AC-021, AC-022, AC-023, AC-024 |
| NFR-001 | Sign-in, dashboard, conversations and automations | J-01–J-05 | API-02, API-03, API-05, API-07, API-11; SIM-01–SIM-05 | AC-004, AC-008, AC-019, AC-024, AC-027 |
| NFR-002 | Public forms, private shell, detail pages and dialogs | J-01–J-05 | API-03, API-06, API-09; error envelope | AC-024, AC-026 |
| NFR-003 | Public and private pages | J-01–J-05 | API-01, API-06, API-11, API-13; shared language and error conventions | AC-027 |
| BR-001 | Registration, sign-in, private workspace and detail recovery | J-01, J-05 | API-01, API-02; scoped conventions | AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-023 |
| BR-002 | Conversations, conversation detail, CRM | J-02, J-04 | API-05, API-06, API-07, API-08 | AC-009, AC-010, AC-012, AC-013 |
| BR-003 | Conversation detail | J-02, J-03 | API-06, API-07 | AC-010, AC-011, AC-012, AC-025 |
| BR-004 | Conversation detail, automation detail | J-03 | API-09, API-11 | AC-014, AC-015, AC-019, AC-025 |
| BR-005 | Automations, automation detail | J-03 | API-10, API-11, API-12 | AC-016, AC-017, AC-018, AC-019, AC-025 |
| BR-006 | Dashboard, CRM, automations | J-05 | API-03, API-08, API-10 | AC-018, AC-020, AC-021, AC-023 |
| BR-007 | Dashboard, notifications, linked details | J-02, J-03, J-05 | API-03, API-07, API-11, API-13 | AC-011, AC-012, AC-016, AC-017, AC-018, AC-019, AC-022 |

## Sign-off and Definition of Done

- [ ] An agency representative can complete access, commercial intake, review, RPA, support, and monitoring using the fictional fixtures.
- [ ] The contact-and-need capture gate, internal approval gate, and same-account permissions behave as agreed; failed automation can be retried without losing history or duplicating the process.
- [ ] Prototype validation records evidence for all criteria, including malformed inputs, unavailable resources, cross-agency access, responsive layout, and keyboard interaction.
- [ ] Screen states, routes, data and API simulation match the source-of-truth documents, and any approved deviations are documented.
- [ ] Relevant repository checks and desktop/mobile prototype tests pass. Production decisions stay tracked separately from sign-off on the simulated scope.
