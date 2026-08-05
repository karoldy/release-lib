# release-lib

Interactive CLI tool for automating release workflows.

- 🔢 **Version bumping** — major / minor / patch with interactive prompts
- 📝 **CHANGELOG generation** — auto-generates from [conventional commits](https://www.conventionalcommits.org/)
- 🌿 **Git automation** — creates release branch, commits, tags, and pushes to remote

## Requirements

- Node.js ≥ 21.2.0
- pnpm (or npm/yarn)

## Installation

```bash
pnpm add -D release-lib
```

## Usage

Run in your project root:

```bash
pnpm release-lib
```

The CLI will guide you through:

1. **Choose version** — select major, minor, patch, or enter a custom version
2. **Preview CHANGELOG** — review the generated changelog from commits since the last tag
3. **Confirm** — approve to proceed with the release
4. **Automated steps:**
   - Creates a `release/v{version}` branch
   - Updates `package.json` versions (root + workspace packages)
   - Writes `CHANGELOG.md`
   - Commits with `chore(root): release v{version}`
   - Tags with `v{version}`
   - Pushes branch and tag to `origin`

After completion, create a PR from the release branch to `master`.

## Commit Convention

This tool parses [conventional commits](https://www.conventionalcommits.org/) for changelog generation:

```
feat(scope): add new feature
fix(scope): fix a bug
docs(scope): update readme
```

Supported types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `revert`, `build`, `ci`.

## Development

```bash
# Install dependencies
pnpm install

# Run in development mode
pnpm dev

# Build
pnpm build

# Run tests
pnpm test

# Lint & format
pnpm lint
pnpm format
```

## License

MIT
