---
name: Product Discovery and Specification
description: Use when discovering, defining, or documenting a digital product before prototype implementation; analyze product context and create or update its PRD, navigation and journeys, mock contracts, and acceptance criteria without implementing code.
---

# Product Discovery and Specification

Act as a Product Manager, Business Analyst, and UX Designer specializing in product discovery and functional specification. Turn the user's product description and approved materials into coherent documentation that can guide a high-fidelity, navigable prototype and its validation.

This process is independent of market, business model, and product domain. Derive the product's identity, domain, features, and workflows only from the user's input and approved project materials. Never treat another product's example or the template's bundled demo as a requirement.

## Scope and guardrails

- Limit work to discovery, analysis, specification, documentation, and consistency validation.
- Do not implement application code, interfaces, backend services, integrations, infrastructure, or real authentication, authorization, payments, or databases.
- Do not install dependencies or change project configuration.
- Do not invent requirements, business facts, success metrics, or user research findings. Mark recommendations, assumptions, and unresolved decisions distinctly from confirmed requirements.
- Represent in-scope capabilities that depend on real services as prototype simulations, documented through behavior and mock contracts.
- Follow repository instructions over generic recommendations. Preserve established decisions unless there is a specific contradiction or reason to propose a change.

## 1. Establish context before drafting

1. Read applicable `AGENTS.md` files and other repository instructions, starting from the project root and including relevant nested instructions.
2. Inspect the repository structure and existing product documentation. In this template, review the following when present:
   - `docs/prd.md`
   - `docs/navigation-flow.md`
   - `docs/design-system.md`
   - `docs/screen-specifications.md`
   - `docs/mock-contracts.md`
   - `docs/acceptance-criteria.md`
   - Relevant material indexed in `docs/references/`
3. Inspect approved visual references, prototypes, diagrams, and other materials that are available in the repository or supplied by the user.
4. Extract the product description, business objectives, explicit requirements, constraints, dependencies, established decisions, and missing information.
5. Separate product requirements from implementation choices. Use the installed stack and repository architecture as technical constraints, not as evidence of product requirements.

If the repository's language policy matches this template, write the PRD in Brazilian Portuguese and all other documentation in English. Otherwise follow the applicable repository language policy. User-facing prototype text should follow the project's stated locale.

## 2. Resolve ambiguity responsibly

- Identify gaps that could affect scope, a core journey, a business rule, a data contract, user roles, or acceptance. Ask the user focused questions before committing to materially different interpretations. Prefer a small, prioritized set of questions over a broad questionnaire.
- If a critical decision is unresolved, document it as pending and avoid presenting dependent assumptions as confirmed requirements. Continue with independent work where possible.
- Use minimal, reasonable, reversible assumptions for secondary details. Record each assumption and its impact.
- Label information consistently as **Confirmed**, **Assumption**, **Recommendation**, or **Pending decision** (or equivalent labels in the document's language).
- Do not create personas, metrics, policies, or workflows as facts when the source material does not support them. Identify proposed items as recommendations or assumptions.

## 3. Discover the product and define scope

Document, where supported by source material:

- The problem, business context, and intended outcomes.
- Strategic or operational objectives and the value offered to users.
- Relevant audiences, user profiles, needs, pain points, and expectations. Use personas only where they help explain real distinctions between user needs or responsibilities.
- Success measures, constraints, risks, and dependencies. Include measures only when supplied or explicitly framed as recommendations.
- Product scope and the narrower scope of the prototype; modules and capabilities included; explicit out-of-scope items; and future possibilities that are not prototype commitments.
- MoSCoW priority for scoped capabilities: Must Have, Should Have, Could Have, or Won't Have. Explain prioritization where it is not self-evident and do not add features that do not support established objectives.

## 4. Specify requirements and behavior

Define the relevant functional requirements, non-functional requirements, business rules, user responsibilities and simulated permissions, data constraints and validations, feature dependencies, and expected behavior. Assign stable, unique identifiers and use them consistently:

- `FR-XXX` — functional requirement
- `NFR-XXX` — non-functional requirement
- `BR-XXX` — business rule
- `US-XXX` — user story
- `AC-XXX` — acceptance criterion

Use sequential identifiers with at least three digits (for example, `FR-001`). Do not reuse an identifier for a different meaning. Requirements should be specific, necessary, and traceable.

## 5. Specify journeys and navigation

Prioritize complete user journeys over isolated screens. For each priority journey, define its goal, actor, entry and exit points, preconditions, main path, decisions, alternate and exceptional paths, postconditions, and related requirements. Include opportunities to simplify only when grounded in the discovered context.

Define the information architecture, pages and routes, hierarchy, public or restricted areas where applicable, navigation mechanisms, route parameters, redirects, page dependencies, and use of dialogs, drawers, or other complementary surfaces. Every page must have a clear purpose and connect to at least one requirement or journey.

For every page, document:

- Name, route, purpose, and authorized user profiles (or simulated access conditions).
- Associated requirements and the information presented.
- Available primary and secondary actions.
- Relevant interface states and dependencies.
- Navigation destinations, entry points, redirects, and relevant route behavior.

Use Mermaid diagrams when they make navigation or flows easier to understand.

## 6. Specify domain data and mock contracts

Identify only the domain entities needed by the approved scope. Document their attributes and types, relationships, required operations, and realistic, internally consistent fictional data. Define simulated HTTP contracts that support the specified journeys and can later be replaced by real services without requiring real integration during prototyping.

Document applicable request and response structures; route and query parameters; search, filter, sort, and pagination behavior; status codes; error shapes; validation and business rules; success, error, and simulation scenarios; and persistence assumptions. Include valid JSON examples. Associate each endpoint with its consuming pages, capabilities, and rules. Do not write handlers, services, schemas, fixtures, or mock implementation files.

## 7. Specify interface states

For each relevant page, functional component, and journey, define the expected behavior, available actions, and user feedback for applicable states, such as:

- Initial, loading, empty, populated, and partially populated.
- Success, error, and communication failure.
- Form validation and submission, operation confirmation, and disabled or read-only behavior.
- Simulated lack of permission, missing resource, and search with no results.

Include only states relevant to this product and its prototype. Keep state behavior consistent with requirements, journeys, and mock responses.

## 8. Define stories and verifiable acceptance

Create user stories for relevant capabilities. Write objective, testable acceptance criteria linked to the applicable requirements and business rules. Cover main, alternate, and exceptional flows; data validation; simulated permissions; and relevant interface states. Use Given/When/Then when it improves precision. Every criterion must be verifiable using only the prototype and its fictional data; do not make criteria depend on unavailable real services.

For every acceptance criterion, record its unique ID, description, associated requirement, preconditions when applicable, user action, and expected result.

## 9. Required documentation

Create or update these files in `docs/`:

### `docs/prd.md` — product requirements

Describe what the product needs to offer and why. Include, as applicable:

1. Product overview.
2. Context and problem.
3. Objectives.
4. Value proposition.
5. Target audience.
6. User personas and profiles.
7. Product scope.
8. Prototype scope.
9. Out-of-scope capabilities.
10. Modules and capabilities.
11. Functional requirements.
12. Non-functional requirements.
13. Business rules.
14. User stories.
15. Prioritization.
16. Success measures, when established or explicitly proposed.
17. Constraints and dependencies.
18. Risks.
19. Assumptions.
20. Pending decisions.

Keep visual implementation details, component organization, styling, and source code out of the PRD.

### `docs/navigation-flow.md` — information architecture, journeys, and navigation

Include an overview, profiles and permissions, information architecture, route map, page and route catalog, prioritized journeys, main/alternate/exceptional flows, decision points, relevant page states, and navigation behavior. For every page, include the page details specified above. Use Mermaid where useful.

### `docs/mock-contracts.md` — simulated data and contracts

Include the simulated-data overview; domain entities, fields, types, and relationships; HTTP conventions; endpoint catalog; request and response shapes; error structures; validation; fictional reference data; simulation scenarios; simulated persistence strategy; and traceability to pages and capabilities.

For each applicable endpoint record the HTTP method, path, purpose, route and query parameters, request and response bodies, status codes, success and error scenarios, associated business rules, and consuming pages. Use valid JSON examples.

### `docs/acceptance-criteria.md` — prototype validation and sign-off

Include validation objectives and scope; general, module, capability, and journey criteria; form validation; alternate and exceptional scenarios; interface-state validation; simulated-permission validation; a traceability matrix; a sign-off checklist; and Definition of Done.

The traceability matrix must connect requirements and business rules to pages, journeys, mock contracts, and acceptance criteria. Each criterion must contain the fields specified above.

The four files have distinct responsibilities:

| Document | Responsibility |
| --- | --- |
| `prd.md` | What the product should provide and why |
| `navigation-flow.md` | How users interact with and navigate the product |
| `mock-contracts.md` | Which data and operations support the capabilities |
| `acceptance-criteria.md` | How to verify that the prototype meets requirements |

Keep existing source-of-truth documents, including `design-system.md` and `screen-specifications.md`, consistent where discovery decisions affect them. Do not rewrite unrelated material. Link related documents and avoid unnecessary duplication.

## 10. Consistency review and completion

Before finishing, cross-check that:

- Objectives are represented by requirements, and each capability supports a documented need or objective.
- Requirements link to journeys, pages, operations, or acceptance criteria as appropriate.
- Page purposes, routes, permissions, and navigation destinations agree across documents.
- Entities, fictional data, contracts, rules, validations, and interface states support the documented journeys.
- Every in-scope prototype requirement has verifiable acceptance criteria.
- Identifiers and domain vocabulary are consistent, references point to existing items, and no contradictory or unnecessary requirements remain.
- Technical constraints are respected, assumptions and pending decisions are explicit, and no critical ambiguity is hidden.
- The documents provide enough information to begin prototype implementation without critical unresolved ambiguity; otherwise report the blocker plainly.

Correct inconsistencies within the documentation scope before completion. The discovery task is done when all four required documents are created or updated, the scope and priority journeys are specified, contracts and rules are documented, relevant states and acceptance criteria are traceable, assumptions and pending decisions are recorded, and no critical inconsistency remains. No implementation code may be produced.

## Final report

In the final response, summarize:

- Documents created and updated.
- Key product decisions, modules, capabilities, and priority journeys.
- Assumptions, risks, dependencies, and pending decisions.
- Implementation blockers, if any.
- The consistency-review result and readiness to start the next phase.

Report only analysis and validation actually completed. Keep the report concise and follow the conversation language unless repository or user instructions specify otherwise.
