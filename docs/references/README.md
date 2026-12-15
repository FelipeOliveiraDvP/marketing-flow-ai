# References

## MarketingFlow AI project brief

Source: the Portuguese project briefing supplied with the discovery request on 2026-12-15. It describes the product purpose (chatbot, AI agents, and RPA for marketing agencies), suggested technologies, eight system modules, and ten MVP capabilities. The [PRD](../prd.md) refers to those capabilities as:

| ID | MVP capability (briefing) |
| --- | --- |
| MVP-1 | Agency registration and access |
| MVP-2 | Chatbot integrated with WhatsApp |
| MVP-3 | AI agent for customer service and commercial qualification |
| MVP-4 | Automatic information collection and briefing |
| MVP-5 | Automatic lead registration in a CRM |
| MVP-6 | Preliminary commercial proposals |
| MVP-7 | RPA for folder creation and document organization |
| MVP-8 | Notifications for follow-up and human approval |
| MVP-9 | Dashboard of leads, customers, and automations |
| MVP-10 | History of conversations and executed processes |

## Discovery decisions

The client confirmed these decisions on 2026-12-15 during the rediscovery. They replace the assumptions of the earlier documentation baseline (commit `1b9465f`).

| ID | Decision |
| --- | --- |
| DEC-01 | Agencies have a team with two roles. The registering person becomes an administrator who manages the team and approves proposals. Members follow leads and conversations. |
| DEC-02 | Registration leads to an onboarding assistant covering simulated WhatsApp connection, agent setup, and document destination before the dashboard. |
| DEC-03 | Agencies configure the AI agents: tone of voice, offered services, qualification questions, briefing fields, and proposal template. Changes affect the simulation. |
| DEC-04 | The WhatsApp chatbot is demonstrated through a simulator that supports free typing as the contact and deterministic scripted scenarios. |
| DEC-05 | Team members can take over a chatbot conversation, reply manually, and return it to the agent. The agent can request human help. |
| DEC-06 | Approvers can edit the draft, approve it, reject it with a reason, or ask the agent for adjustments, with version and decision history. |
| DEC-07 | An approved proposal is sent to the contact through simulated WhatsApp. The contact's acceptance or refusal is recorded, and acceptance converts the lead into a customer. |
| DEC-08 | The CRM has pipeline stages (New, Qualified, Proposal, Negotiation, Won, Lost) with stage moves, lead detail, manual editing, and conversion into a customer. |
| DEC-09 | RPA is an automation catalog with trigger, activation, runs, failures, and retry. |
| DEC-10 | The Projects and Administrative agents are included as basic versions with Should Have priority. |
| DEC-11 | Team notifications are in-app only. |
| DEC-12 | The dashboard includes KPIs, charts, and a period filter. |
| DEC-13 | Demo data persists in the browser across tabs and reloads, with an action to restore the demo data. |
| DEC-14 | A platform administration area above agencies lists all agencies, their plans, and usage. |

No product-specific Figma, screenshot, or visual identity has been supplied. Record the source, revision, covered screens, and approved deviations here when a product visual is provided.

## Analytical dashboard

Template reference: `dashboard_anal_tico.html`, cited by the repository's earlier layout update. The HTML itself is not present in the workspace. Its analytical indicators, export, and period controls document the bundled demo. They are not MarketingFlow AI requirements. See the [design system](../design-system.md#template-demo-reference) for the recorded baseline.

## Bundled demo

The [repository README](../../README.md) describes the runnable template. The [archived users demo change](../../openspec/changes/archive/2026-12-14-standardize-api-with-users-demo/proposal.md) explains why the demo directory exists. These materials are technical references for implementation; product routes and behavior are specified in the [navigation flow](../navigation-flow.md).
