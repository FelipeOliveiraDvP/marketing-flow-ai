# Mock API contracts

## Shared conventions

- Use English resource names and technical values. Use plural nouns and `kebab-case` for multiword URL segments (for example, `/api/user-groups`). A documented action such as `/api/auth/login` may use a verb.
- Use `snake_case` for JSON keys and query parameters, including nested fields. Enumerate typed values as `lower_snake_case` strings. Preserve the original language of free-text data and write user-facing messages in Brazilian Portuguese.
- List collections using `GET` with query parameters for filtering, pagination, and sorting. Document supported parameters and reject unknown, repeated, or invalid parameters with `400`. Each resource documents its own allowed filter and sort values.
- Return a representation directly for a successful single-resource operation. Return `201` for creation, `200` with the updated resource for an update, and `204` with no body for deletion.
- Use `400` for invalid input, `401` for missing or invalid credentials, `403` for insufficient permissions, `404` for missing resources, and `409` for conflicts with the current resource state.

### Paginated responses

`page` starts at 1. `page_size` defaults to 30 and accepts integers from 1 to 100. Endpoints document their default ordering and use a stable tie-breaker. `total` counts all matching visible records before slicing the requested page. Return `200` with `items: []` for no matches or a page beyond the results, preserving the requested page and matching total. Include all effective pagination and ordering parameters:

```json
{
  "items": [],
  "page": 1,
  "page_size": 30,
  "total": 0,
  "order_by": "created_at",
  "sort_direction": "asc"
}
```

### Errors

All JSON errors use `message`, a stable `UPPER_SNAKE_CASE` `code`, and `errors`. Clients can branch on `code` and display `message`. Each entry in `errors` contains one field path, such as `email`, `address.postal_code`, or `items[0].name`. General errors use an empty array.

```json
{
  "message": "Já existe um usuário com esse e-mail.",
  "code": "EMAIL_ALREADY_EXISTS",
  "errors": [{ "email": "O e-mail informado já está cadastrado." }]
}
```

## Entities and seed data

<!-- Describe entity fields and relations. Use deterministic fixtures for test scenarios. -->

`User` has `id` (opaque string), `name`, `email`, `status` (`active` or `inactive`), and `created_at` (UTC date-time string). The mock directory starts with 36 deterministic synthetic records. Mutations are kept in memory until the document reloads. These users are independent of the demo login and cannot be used to sign in.

## Endpoints

<!-- For each endpoint, record method, path, input, output, status codes, and scenario behavior. -->

### Users demo

| Method and path | Request | Success | Expected errors |
| --- | --- | --- | --- |
| `GET /api/users` | Query parameters below | `200` paginated `User` records | `400 INVALID_INPUT` |
| `POST /api/users` | JSON with `name`, `email`, and `status` | `201` created `User` | `400 INVALID_INPUT`, `409 EMAIL_ALREADY_EXISTS` |
| `PATCH /api/users/{id}` | JSON with at least one of `name`, `email`, or `status` | `200` updated `User` | `400 INVALID_INPUT`, `404 USER_NOT_FOUND`, `409 EMAIL_ALREADY_EXISTS` |
| `DELETE /api/users/{id}` | No request body | `204` no body | `404 USER_NOT_FOUND` |

`POST` requires all three writable fields. `PATCH` preserves omitted fields and accepts only writable fields. Both reject non-object JSON, unknown fields, and invalid values. Trim surrounding whitespace from `name` (2–100 characters) and `email` (valid address, up to 254 characters); store email in lowercase and check uniqueness case-insensitively. An update may retain its own email address. Failed writes leave the directory unchanged.

| Query parameter | Accepted values | Default |
| --- | --- | --- |
| `search` | Up to 100 characters after trimming; matches a substring of the name or email, ignoring case and accents | No search filter |
| `status` | `active`, `inactive`; combined with `search` when both are supplied | Both statuses |
| `page` | Positive integer | `1` |
| `page_size` | Integer between `1` and `100` | `30` |
| `order_by` | `created_at`, `name` (Portuguese collation); ties use ascending ID order | `created_at` |
| `sort_direction` | `asc`, `desc` | `asc` |

Example: `GET /api/users?search=joao&status=active&page=1&page_size=10&order_by=name&sort_direction=asc`.

## Bundled demo contract

`POST /api/auth/login` accepts `{ email, password }` and returns `200` with `{ user: { id, name, email } }` for the demo account. It returns `400 INVALID_INPUT` with field errors where applicable, or `401 INVALID_CREDENTIALS` with `errors: []`. Login keeps the returned user in tab session storage; logout removes it locally. The response has no auth token and the form credentials are not stored in the session. The private routes use the prototype tab-session guard; the mock users API has no authorization layer.
