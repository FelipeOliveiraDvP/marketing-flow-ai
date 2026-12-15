# Prototype API delta

## REMOVED Requirements

### Requirement: Private users demo exercises the API

**Reason**: The bundled directory is a technical example. User management is outside the product prototype's confirmed scope and it has no destination in the product navigation.

**Migration**: Replace the demo `/users` route and its route-specific validation when implementing the product. Retain the shared JSON API requirements; keep the directory endpoints as template references. Validate product-specific lists and mutations through the new workspace journeys.
