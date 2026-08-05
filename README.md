# release-lib

Interactive CLI tool for automating release workflows.

- 🔢 **Version bumping** — major / minor / patch with interactive prompts
- 📝 **CHANGELOG generation** — auto-generates from [conventional commits](https://www.conventionalcommits.org/)
- 🌿 **Git automation** — creates release branch, commits, tags, and pushes to remote
- 📁 **Multi-project support** — manage multiple projects from a single config file

## Requirements

- Node.js ≥ v16
- pnpm

## Setup

1. Clone and install:

```bash
git clone <repo-url> release-lib
cd release-lib
pnpm install
```

2. Create a config file:

```bash
cp release.config.example.json release.config.json
```

3. Register your projects in `release.config.json`:

```json
{
  "projects": {
    "my-app": "/Users/turbo.su/Projects/my-app",
    "my-lib": "/Users/turbo.su/Projects/my-lib"
  }
}
```

## Usage

Run from the release-lib directory:

```bash
# Interactive — pick from registered projects
pnpm dev

# Target a registered project by name
pnpm dev --project my-app

# Target any project by path
pnpm dev --project /path/to/any-project
pnpm dev -p ../another-project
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
