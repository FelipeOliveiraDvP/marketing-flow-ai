# Commit message instructions

- Summarize the staged diff using Conventional Commits: `<type>(<optional-scope>): <description>`.
- Use a lowercase English type: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, or `revert`. Omit the parentheses when there is no scope. If useful, use a short English scope such as `auth` or `tooling`.
- Write a concise, imperative description in Brazilian Portuguese. Keep the entire first line within 120 characters and do not end it with a period.
- For a breaking change, add `!` before the colon or a `BREAKING CHANGE:` footer. Separate an optional body or footer with a blank line.
- Return the commit message as plain text without Markdown or commentary.

Examples:

- `feat(auth): adicione login de demonstração`
- `fix(navigation): feche o menu ao trocar de página`
- `chore(tooling): configure os hooks de Git`
