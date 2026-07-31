# AGENTS.md

This file provides guidance to AI assistants working on the project. See also [CONTRIBUTING.md](CONTRIBUTING.md) for code style and workflow rules.

## Project Overview

`astro-hotspot` is an Astro integration that registers a custom image service. The service wraps Astro's default Sharp service and adds focal-point ("hotspot") cropping: callers pass `hotspot="70% 34%"` or `hotspot={x, y}` to `<Image>` / `<Picture>` / `getImage()`, and Sharp's `extract()` crops the source around that point before the regular resize + encode.

## Commands

- **Build**: `pnpm build` (`tsc` → emits `dist/*.{js,d.ts}`)
- **Typecheck only**: `pnpm check` (`tsc --noEmit`)
- **Tests**: `pnpm test` (Vitest)
- **Pack locally**: `pnpm pack` (produces `astro-hotspot-<version>.tgz` for smoke-testing in a consumer)
- **Publish**: `pnpm publish` (runs `prepublishOnly` → build first)

Always use `pnpm` (not `npx`). Always run `pnpm format` after making changes.

## Changelog

`CHANGELOG.md` is **required** for every user-facing change — add a bullet under `## Unreleased` in the same commit as the change, never as a follow-up. Keep it terse: one line per change, no category subheadings, no link references.

- User-facing means a consumer can observe it: public API, service behaviour, exported types, or the `astro` / `sharp` peer ranges
- Not user-facing, so no entry: refactors, tests, CI, formatting, `devDependencies` bumps, lockfile churn
- On release, `## Unreleased` stays in place and the new version heading is inserted below it
- `CHANGELOG.md` is listed in `package.json#files`, so it ships in the tarball

## Tech Stack

- **TypeScript** in strict mode, ESM-only (`"type": "module"`)
- **tsc** for build (no bundler — published as plain ESM + `.d.ts`)
- **Vitest** for unit tests
- **Astro** and **Sharp** are peer dependencies — installed for development, expected from the consumer at runtime
- **pnpm** (>=10.30.0) with exact versioning in `devDependencies`
- **Node >=22.12.0**

## Architecture

Three source files in `src/`, each mapped to a separate package export:

- **`src/types.ts`** → `astro-hotspot/types`. Public type definitions only (`Hotspot`, `HotspotCoord`). No runtime cost — for downstream packages that want to type their own APIs without pulling in the service.
- **`src/service.ts`** → `astro-hotspot/service`. The `LocalImageService` implementation. Overrides `getURL` / `parseURL` to round-trip a `hotspot=x,y` query param, and `transform` to do `sharp(buf).extract(...)` before delegating resize + encode to the base Sharp service. Also exports `parseHotspot` for reuse.
- **`src/index.ts`** → `astro-hotspot`. The integration factory + the `Astro.CustomImageProps` augmentation that surfaces `hotspot` as a known prop on `<Image>`, `<Picture>`, and `getImage()`.

## Code Conventions

- Use `type` over `interface`
- Prefer arrow functions (`export const foo = () => …`) over `function` declarations
- Use indexed access (`LocalImageService["transform"]`) to type service methods so parameter types come from the Astro interface — internal Astro types like `ImageTransform` aren't publicly reachable, and contextual typing breaks across the `...baseSharpService` spread
- Default to writing no comments. Only add one when the WHY is non-obvious (a workaround, a hidden constraint). Don't explain WHAT the code does — well-named identifiers cover that
- `import type` for type-only imports (required by `verbatimModuleSyntax`)
- Run `pnpm format` after making changes

## Publishing

- Cut releases with `scripts/release.sh patch|minor|major` — it bumps the version, inserts the version heading below `## Unreleased`, commits and tags. It never pushes or publishes
- `pnpm publish` runs `prepublishOnly` (the build) automatically
- The tarball contents are controlled by `package.json#files` (currently `["dist", "README.md", "CHANGELOG.md"]`); `LICENSE` and `package.json` are included by npm regardless — `CHANGELOG.md` is **not**, which is why it must stay listed
- Verify with `pnpm publish --dry-run` before going live — it prints the exact file list that would be uploaded

## Known Constraints

- `propertiesToHash` must list every transform property that affects the final image bytes — otherwise two transforms with different settings collide on the same output filename. Currently includes the eight Sharp defaults plus `"hotspot"`. If we add new transform options, they must be listed here too.
- `getHTMLAttributes` must strip every custom prop before delegating. The base service spreads whatever it doesn't recognise onto the element, so an unstripped prop renders as an HTML attribute. A new transform option therefore needs handling in **both** places — here and in `propertiesToHash`.
