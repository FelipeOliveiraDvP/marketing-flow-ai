# GitHub Copilot Instructions

Read and follow the root `AGENTS.md` before generating or modifying code.

Inspect installed dependencies, existing components, and project documentation before implementation. Consult the Mantine MCP server to verify component APIs and use the installed Mantine version as the compatibility source of truth.

Use native Mantine components, a centralized theme, Mantine Form, CSS Modules, and Tabler Icons. Do not introduce shadcn/ui, Tailwind CSS, Radix UI, Material UI, or other competing component libraries.

Apply the installed skills according to the task, adapting generic advice to Mantine conventions. Preserve documented architecture, design tokens, and mock API contracts. Run the relevant validation commands before reporting completion.

When generating a commit message, follow [the commit message instructions](commit-message-instructions.md) and base the summary on the staged changes.
