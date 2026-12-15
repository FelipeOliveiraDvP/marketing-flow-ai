# Tasks

## 1. Agency access and product navigation

- [ ] 1.1 Add mock agency registration, sign-in, and tab-scoped account state with the two fixture agencies. Verify input validation, duplicate email handling, sign-out, and isolated access using AC-001–AC-008.
- [ ] 1.2 Wire the public and private route structure and localized shell, replacing the template product entry and retiring its `/users` destination. Replace affected route tests, verify protected redirects and unavailable pages, and reconcile the route catalog and access contracts with the delivered behavior.

## 2. Simulated conversations, briefs, and CRM

- [ ] 2.1 Add the three scripted conversation paths, transcript history, and step actions. Verify the intake and support states and recovery with AC-009, AC-012, AC-013, and the conversation case in AC-025.
- [ ] 2.2 Connect lead capture, read-only client data, brief completion, and draft generation to the same scoped data. Verify CRM links, duplicate handling, and partial and completed briefs with AC-010–AC-012 and CRM coverage in AC-021 and AC-023. Record any approved changes to fields, scenarios, and screen states in the source documents for this group.

## 3. Approval and document automation

- [ ] 3.1 Add internal proposal confirmation and the single-run transition. Verify cancellation, cross-agency rejection, repeated approval, and lost-response recovery with AC-006, AC-014, AC-015, and AC-025.
- [ ] 3.2 Add automation detail and history, simulated file organization outcomes, and retry. Verify queued, succeeded, failed, and refreshed states with AC-016–AC-019. Reconcile the mock result shapes, retry states, and approved deviations with the source documents for this group.

## 4. Dashboard and notification monitoring

- [ ] 4.1 Add the scoped dashboard and link it to the CRM and automation history. Verify counts, links, linked list search and filter behavior, and error recovery with AC-020, AC-021, AC-023, and AC-024.
- [ ] 4.2 Connect in-app review and outcome events to the notification list and recent dashboard activity. Verify event ordering and record links with AC-022 and the outcome checks in AC-016–AC-019. Reconcile notification behavior and scope in the affected documentation.

## 5. Integrated validation

- [ ] 5.1 Run TypeScript, lint, production build, and the relevant desktop/mobile prototype tests. Exercise keyboard access and the fictional-only simulation boundary with AC-026 and AC-027.
- [ ] 5.2 Walk J-01–J-05 from their documented entry points, capture acceptance evidence, and complete the sign-off checklist with any approved deviations recorded in the source-of-truth documents.
