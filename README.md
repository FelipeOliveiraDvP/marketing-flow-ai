# Navigable prototype template

A neutral React and Mantine starting point for building navigable prototypes with coding agents and deterministic mock data. Replace the demo with the requirements and approved visual references for your project.

## Run locally

Use the Node.js version in `.node-version` and the pnpm version in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

The demo opens at `/login` with `admin@email.com` and `Asdf@1234` prefilled. Signing in calls the mock HTTP endpoint and opens `/dashboard`. The session survives refreshes in the same tab; signing out clears it. These credentials and the client-side route guard are for demonstration only.

MSW starts before the app uses the API, in both development and built previews. Set `VITE_ENABLE_MOCKS=false` **before** starting the dev server or running the build to disable it. The preview needs localhost or HTTPS for the service worker. For a static deployment, configure an SPA fallback to `index.html` for navigation routes so direct links work.

```bash
pnpm run build
pnpm run preview
```

## Build a prototype

1. Fill in the [PRD](docs/prd.md) and index the approved Figma links, screenshots, and examples in [references](docs/references/README.md).
2. Record screen behavior, navigation, design decisions, API contracts, and acceptance criteria in `docs/`.
3. Use `AGENTS.md` to guide implementation. Use OpenSpec for substantial requirements or workflow changes; apply small, well-scoped changes directly and update the affected docs in either case.
4. Put domain code in `src/features/`, route composition in `src/app/`, shared Mantine UI in `src/components/`, and mock HTTP handlers in `src/mocks/`. Customize shared tokens in `src/theme/`.

Interface copy and the PRD are in Brazilian Portuguese. Other documentation, identifiers, entities, and routes are in English.

## Agent setup

The repository includes project-local configurations for the Mantine and Playwright MCP servers. Open or trust the workspace in the intended client and approve server startup if prompted. The servers launch pinned packages through `npx`, which must be on the client's PATH; project dependencies are still managed with pnpm.

| Client | Configuration |
| --- | --- |
| OpenCode | `opencode.json` |
| GitHub Copilot (VS Code) | `.vscode/mcp.json` and `.github/copilot-instructions.md` |
| Codex | `.codex/config.toml` and `AGENTS.md` |
| Claude Code | `.mcp.json` and `CLAUDE.md` |

Skills include OpenSpec, Mantine Form, Mantine Combobox, Mantine Custom Components, UI/UX Pro Max, Anthropic Frontend Design, Impeccable, and Vercel Web Design Guidelines. Shared skills live in `.agents/skills/`, with client-specific paths where needed. Impeccable's optional automatic hooks are not installed; use its design workflows on demand.

## Validate

```bash
pnpm run test                    # format, types, lint, Knip, Vitest, build
pnpm exec playwright install chromium
pnpm run test:e2e                # desktop and mobile Chromium
pnpm run storybook               # work on a component in isolation
pnpm run storybook:build         # build the component catalog
```

Vitest runs `src/**/*.test.{ts,tsx}` through Vite Plus. Playwright runs browser tests in `tests/e2e/`; set `PLAYWRIGHT_PORT` if another workspace already uses port 4173. If you update MSW, regenerate its checked-in worker with `pnpm exec msw init public/ --save`.

## Git hooks and commit messages

`pnpm install` sets up Husky. If lifecycle scripts were skipped during installation, run `pnpm run prepare` from the repository root to enable the hooks.

- Before a commit, Oxlint checks staged TypeScript files using the rules in `vite.config.ts`. Fix and stage any reported issues, then retry the commit.
- Commitlint validates the message before Git creates the commit. GitHub Actions also validates commits introduced by the pull request.
- Follow the [commit message instructions](.github/commit-message-instructions.md), for example `fix(auth): corrija a validação do e-mail`. The VS Code commit message generator uses the same instructions.
