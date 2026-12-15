# MarketingFlow AI MVP prototype

## Why

Marketing agencies spend team time handling incoming messages, collecting information, and organizing follow-up work. The prototype will let stakeholders validate whether MarketingFlow AI can carry a request from a WhatsApp conversation to a usable brief, an internally approved preliminary proposal, and a visible automation outcome.

## What Changes

- Define the first product baseline from the project briefing: agency registration and access, simulated WhatsApp support and qualification, automatic CRM lead capture, briefs, preliminary proposals, human approval, folder organization, notifications, and operational history.
- Use the confirmed prototype gates: capture the lead when contact and commercial need are known; let the agency account approve the preliminary proposal internally; start folder organization after approval.
- Use deterministic fictional data throughout. The client list starts from sample records; advanced agents and live integrations are outside this prototype.
- **BREAKING (template demo only):** The eventual product prototype replaces the scaffold login and analytical dashboard experience and omits the demo `/users` page from the product routes. The shared mock API standard remains in force.

## Capabilities

### New Capabilities

- `agency-access`: Simulated agency registration, sign-in, session lifecycle, and workspace isolation.
- `conversation-workflows`: Simulated WhatsApp support and commercial qualification, CRM capture, and briefing and preliminary proposal generation.
- `approval-and-automation`: Human approval of the draft, simulated folder and document organization, and recovery from a failed run.
- `operations-monitoring`: Workspace dashboard, in-app notifications, and access to conversation and automation history.

### Modified Capabilities

- `prototype-api`: Remove the product-routing requirement for the template users demo while preserving the shared API conventions and the demo API as a technical reference.

## Impact

- Discovery updates the [PRD](../../../docs/prd.md), [navigation](../../../docs/navigation-flow.md), [screen specifications](../../../docs/screen-specifications.md), [mock contracts](../../../docs/mock-contracts.md), [acceptance criteria](../../../docs/acceptance-criteria.md), [design system](../../../docs/design-system.md), and [reference index](../../../docs/references/README.md).
- Later implementation will affect route and session composition, the template dashboard and navigation, feature views, and mock HTTP handlers. No production service or provider dependency is selected by this change.
- The prototype assumptions and production decisions are recorded in the PRD; neither governs production qualification, permissions, pricing, or storage.
