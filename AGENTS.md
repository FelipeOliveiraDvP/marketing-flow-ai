# AGENTS.md

## Project purpose

This repository is a reusable foundation for building high-fidelity, navigable software prototypes using React and Mantine UI. Validate requirements, user experience, navigation, and business workflows with the client before migrating the validated prototype to the production codebase.

Keep the template neutral. Derive a project's identity, entities, endpoints, features, navigation, and experience from its documentation and approved materials, including visual examples and Figma. The bundled login and dashboard demonstrate the architecture and do not establish product requirements.

## Source of truth

Before implementing a feature, read:

- `docs/prd.md`
- `docs/navigation-flow.md`
- `docs/design-system.md`
- `docs/screen-specifications.md`
- `docs/mock-contracts.md`
- `docs/acceptance-criteria.md`

Read relevant material indexed in `docs/references/`. Documented requirements and architectural decisions take precedence over generic skill recommendations. Do not invent business requirements. Record relevant assumptions and deviations in the affected documentation.

Write all user-facing interface text and the PRD in Brazilian Portuguese. Use English for all other documentation, OpenSpec artifacts, code, identifiers, entities, endpoints, and file names.

## Working with requests

- For a vague request, look for answers in the docs, references, and existing behavior first. Make minimal, reversible assumptions and record them. Ask when ambiguity changes a core journey, business rule, data contract, or the user's scope materially.
- Use OpenSpec for substantial changes to requirements, contracts, or cross-feature workflows. Small, well-scoped changes can go directly to implementation. Respect explicit requests to use or skip OpenSpec; do not make formal artifacts a prerequisite for every request.
- Update affected source-of-truth documents in either workflow. Keep requirements, navigation, screen states, contracts, and acceptance criteria consistent with each other.

## Commit messages

When proposing or creating a commit, use Conventional Commits: a lowercase English type, an optional English scope, and a concise imperative description in Brazilian Portuguese. Use the staged diff and follow [the commit message instructions](.github/commit-message-instructions.md). If a hook rejects a commit, fix the staged code or the message and retry without bypassing the hook.

## Technology stack

React, TypeScript, Vite Plus, pnpm, Mantine v9 (Core, Form, Hooks, Charts, Notifications, Modals, and Dates), Tabler Icons, CSS Modules, React Router, TanStack Query, Mock Service Worker, Zod, Playwright, and Storybook. Use installed package versions as the compatibility source of truth.

Mantine is the exclusive UI component framework. Do not introduce Tailwind CSS, shadcn/ui, Radix UI, Material UI, Chakra UI, Bootstrap, Styled Components, Emotion, React Hook Form, or alternative icon libraries. Do not recreate primitives already provided by Mantine.

## Mantine documentation and agent skills

Before choosing components for a new interface or a material interaction change, inspect reusable project components and use the Mantine MCP server configured in `opencode.json` to find suitable Mantine options. Use `search_docs` or `list_items` to discover candidates, `get_item_doc` to review their behavior and states, and `get_item_props` or `get_api` when you need to confirm an API. Check the chosen component against the required behavior, responsive layout, and keyboard interaction.

Consult the MCP server before using unfamiliar Mantine hooks or APIs as well. If it is unavailable, use the [official docs](https://mantine.dev/), including [llms.txt](https://mantine.dev/llms.txt) and the [Styles API reference](https://mantine.dev/styles/styles-api/), and consult [Mantine UI examples](https://ui.mantine.dev/) for composition patterns as needed. Verify APIs against the installed release, especially when an upstream skill targets another Mantine major. Do not invent props or rely on deprecated APIs.

- `mantine-form`: forms, validation, and form context.
- `mantine-combobox`: advanced selection components.
- `mantine-custom-components`: reusable custom components and the Styles API.
- `ui-ux-pro-max`: UX decisions and design systems.
- `frontend-design`: visual composition and interface quality.
- `impeccable`: visual refinement.
- `web-design-guidelines`: usability and accessibility review.

Translate generic skill recommendations into the project's Mantine conventions.

## Theming and components

- Isolate `createTheme` and shared visual decisions in `src/theme/`, applied through `MantineProvider`. Use theme tokens, CSS variables, semantic colors, component defaults, and the Styles API. Avoid duplicating values or hardcoding theme decisions across pages.
- Use Mantine's default theme and component styles when `docs/design-system.md` has no approved product design decisions. Template comments and bundled demo descriptions do not count as approved design decisions. Apply approved decisions where specified and keep Mantine defaults for the rest. Do not invent branding, tokens, or global visual overrides to fill gaps.
- Prefer a native Mantine component when it meets the requirements. Otherwise, compose Mantine components and reuse suitable project compositions. Build a custom component on Mantine primitives only when those options do not meet the requirements. Use `AppShell` for administrative layouts and `Group`, `Stack`, `Flex`, `Grid`, or `SimpleGrid` for composition. Use colocated CSS Modules for complex layout and component-specific styling.
- Keep layouts in `src/components/layout/` and reusable compositions in `src/components/shared/`. Avoid wrappers that only rename Mantine primitives. Use Tabler Icons exclusively and provide accessible labels for icon-only actions.
- Use `@mantine/form` for non-trivial forms and Zod for schema and contract validation where appropriate. Provide visible labels, required-field indicators, actionable validation and error messages, submission states, success feedback, and keyboard access.

## Application architecture

- Keep app bootstrap, providers, and routing in `src/app/`, route screens in `src/pages/`, and domain functionality in `src/features/`. Keep shared UI independent of the router.
- Use TanStack Query for asynchronous state, and MSW handlers in `src/mocks/` to simulate HTTP endpoints. Use deterministic seed data. Keep contracts, data fetching, business workflows, and presentation separate. Do not import handlers or API response fixtures into presentation components.
- Keep environment-specific configuration and browser storage behind app or feature boundaries. Simulate backend services, production databases, authentication, payment processing, AI inference, messaging, and background processing through realistic journeys and mock contracts.
- Give all visible actions meaningful behavior. Avoid dead controls, incomplete routes, and inaccessible interactions.

## Design and validation

Prioritize clear hierarchy, legible typography, appropriate information density, responsiveness, accessible interactions, predictable navigation, and useful feedback. Cover loading, empty, and error states where relevant. Avoid generic AI-generated motifs, excessive gradients, decoration, and card nesting.

Before completion, run TypeScript, lint, and production build checks and relevant Playwright tests. Inspect desktop and mobile layouts, validate keyboard interaction and accessibility, compare against the documented design system, and record assumptions and deviations. Report only validations that were actually executed and their results.

## Production portability

The target production SaaS monorepo uses Next.js, NestJS, PostgreSQL, Prisma, and Mantine. Keep reusable React components compatible with Next.js client components: pass navigation and other dependencies through explicit props, colocate CSS Modules, and avoid direct access to `localStorage`, `window`, and `document` in reusable UI. Keep route definitions, HTTP contracts, environment configuration, business logic, and state adapters outside reusable components.

Authentication, authorization, billing, and organization management must remain replaceable. Preserve validated journeys while replacing simulated infrastructure and business rules during production integration.
