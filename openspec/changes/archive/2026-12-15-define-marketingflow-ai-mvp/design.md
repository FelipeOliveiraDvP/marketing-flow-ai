# Design

## Context

The repository currently runs a neutral template with sign-in, a tab session, a private shell, a sample analytical dashboard, and a mock users directory. Keep the documented repository boundaries and [shared mock API conventions](../../../docs/mock-contracts.md#shared-conventions). The [product PRD](../../../docs/prd.md) and [route catalog](../../../docs/navigation-flow.md#route-catalog) replace the demo's behavior for product implementation.

## Goals / Non-Goals

**Goals:** Make the same scoped mock records inspectable from the conversation, dashboard, CRM, notifications, and run history. Make failure and repeat actions demonstrable without losing approved records or producing duplicate side effects.

**Non-Goals:** Live ingestion, inference, authentication, process execution, or storage; production access policies or data retention; a custom theme without approved visual references.

## Decisions

1. **Reuse the route and shell boundaries for the product.** Keep agency access and routers outside reusable UI. Compose product pages using the existing UI baseline. Show the brief and proposal beside the originating transcript and link directly to the proposal section; a standalone proposal editor would interrupt review and would require out-of-scope editing behavior.
2. **Use a tab-scoped mock workspace shared by the product HTTP endpoints.** Derive agency scope from the active demo key, and clear the rendered workspace and query data on sign-out. This supports isolation checks and same-tab reloads with a fixed seed. Component-only data would let histories diverge; a live data store would be unnecessary for the simulated journeys.
3. **Use scripted exchanges and scoped, repeatable transitions.** Derive the lead and partial brief from the commercial scenario, and finish the draft and review event as one transition. Associate one run with an approved proposal. A timed mock result plus recorded attempts makes success, failure, and retry observable without a queue service or a real file system.
4. **Build monitoring from the same records.** Derive counts from current scope, present attempt outcomes in the notification timeline, and use stable record links. Avoid independent dashboard fixtures, which would let metrics disagree with CRM, approval, or automation state.

## Risks / Trade-offs

- Fixture success can be mistaken for real capability → label demo activity and keep real service decisions in the PRD backlog.
- Context could leak between accounts after session changes → clear active workspace views and verify scoped reads, links, and writes from both sample agencies.
- Network interruptions or replay could duplicate writes → specify atomic transitions, stable scope keys, conflict responses, and reconciliation from the latest state before another decision.

## Migration Plan

Implement the product entry and shell, then wire in the conversation workflow, approval and run workflow, and monitoring. Replace the template login and analytical dashboard scenarios with product-specific checks, and retire `/users` as a product destination. Preserve the reusable API conventions and directory contract reference. No existing product data or production deployment needs migration.

## Open Questions

See the [pending decisions in the PRD](../../../docs/prd.md#premissas-e-decisões-pendentes) for production policies and visual references. None is required to exercise the scoped simulated journeys.
