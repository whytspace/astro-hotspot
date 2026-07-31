# Contributing

## Getting Started

```sh
pnpm install
pnpm test    # runs the Vitest suite
pnpm build   # emits dist/
```

## Workflow

1. Make your changes
2. Run `pnpm check` to verify TypeScript
3. Run `pnpm test` to run the unit tests
4. Run `pnpm build` to verify the build
5. Run `pnpm format` to format code with Prettier
6. Add a `CHANGELOG.md` entry if the change is user-facing (see below)
7. Commit with the format described below

## Changelog

Every user-facing change **must** get a `CHANGELOG.md` bullet under `## Unreleased`, in the same commit as the change itself. One line per change, written for consumers – describe the effect, not the implementation.

- User-facing: public API, service behaviour, exported types, and the `astro` / `sharp` peer ranges
- Not user-facing, so no entry: refactors, tests, CI, formatting, `devDependencies` bumps, lockfile churn

## Git Commits

Commits follow a structured format:

```
<type>: <title>

<body>
```

### Title

- Prefixed with a change type and brief description
- Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `style`, `test`
- Keep the title under ~50 characters (after the prefix)

### Body

- Separated from the title by an empty line
- Describe what changed and why – use text or a bullet list
- Markdown formatting like **bold** or `code` is allowed
- Do not manually wrap lines at 72 characters

## Code Style

- **TypeScript**: use `type` over `interface`
- **Arrow functions**: prefer `export const foo = () => …` over `function foo()`
- **Type-only imports**: use `import type` (required by `verbatimModuleSyntax`)
- **Comments**: write them only when the WHY is non-obvious. Don't explain WHAT the code does — identifiers should already do that

## Tests

Tests live in `test/` and run via Vitest.

## Releases

1. Cut the release: `scripts/release.sh patch|minor|major`
2. Push: `git push --follow-tags`
3. Publish: `pnpm publish`

`scripts/release.sh` refuses to run outside `main` or on a dirty worktree, runs `check`, `test`, `build` and `format:check`, bumps the version, inserts the new version heading below `## Unreleased` in the changelog, then commits and tags. It never pushes or publishes.

The `prepublishOnly` script runs the build before the tarball is uploaded; if `tsc` fails, the publish aborts. Use `pnpm publish --dry-run` to inspect the file list before going live.
