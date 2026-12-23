# AGENTS.md

This file provides guidance to AI coding agents working with code in this repository.

## Commands

```bash
pnpm install          # Install workspace dependencies
pnpm build            # Build all packages with Turborepo
pnpm test             # Run tests (unit only)
pnpm test:watch       # Run package tests in watch mode
pnpm lint             # Check with Biome
pnpm lint:fix         # Auto-fix lint issues
pnpm format           # Format with Biome
pnpm --filter docs dev  # Start the Fumadocs site on port 3001
```

To run a single test file:

```bash
pnpm --filter @jimdrury/storyblok-component-schema exec vitest run src/path/to/file.test.ts
```

The docs site is served at `/docs/storyblok-component-schema`.

## Environment

Create `packages/storyblok-component-schema/.env.local` with:

```
STORYBLOK_API_TOKEN=your-management-api-token
STORYBLOK_SPACE_ID=your-space-id
```

Files matching `*.integration.test.ts` hit the real Storyblok API and require credentials.

## Architecture

This is a Turborepo. The published package lives in `packages/storyblok-component-schema`. The Fumadocs app lives in `docs`.

The package is a Terraform-style CLI for managing Storyblok components as TypeScript source files. The workflow is: define components in `schema/` → `storyblok-component-schema plan` diffs local vs remote → `storyblok-component-schema apply` executes the diff against the API.

### Data flow

```
schema/*.ts  →  discoverComponents()  →  computePlan()  →  applyPlan()
                                                    ↓
                                           Storyblok API (read)
```

- **`packages/storyblok-component-schema/src/cli/discover.ts`** — dynamically imports each `schema/*.ts` file and collects the default exports as `ComponentDefinition` objects.
- **`packages/storyblok-component-schema/src/cli/plan.ts`** — fetches remote state (components, folders, tags), diffs it against local definitions, and returns a `Plan` with typed `PlanAction[]`.
- **`packages/storyblok-component-schema/src/cli/apply.ts`** — executes a `Plan` against the API in dependency order: folders first (shallow-to-deep), then tags, then creates/updates, then deletes (components first, folders deep-to-shallow).
- **`packages/storyblok-component-schema/src/cli/payload.ts`** — converts a `ComponentDefinition` into a Storyblok API payload, resolving folder paths → UUIDs and tag names → IDs.
- **`packages/storyblok-component-schema/src/cli/api/storyblok.ts`** — thin Axios wrapper around the Storyblok Management API.
- **`packages/storyblok-component-schema/src/cli/env.ts`** — loads `.env`/`.env.local`, validates with Zod, and returns a `StoryblokApi` instance.

### Schema layer

`packages/storyblok-component-schema/src/schema/component-type/` and `packages/storyblok-component-schema/src/schema/field-type/` contain the public API used in `schema/*.ts` files:

- **`component-type/`** — `contentType()`, `nestable()`, and `universal()` factory functions. Each validates params with Zod, then calls `buildSchema()` to convert the `schema` array into a keyed object (handling `tab()` grouping).
- **`field-type/`** — one file per Storyblok field type (`text`, `richtext`, `blocks`, `asset`, etc.). Each factory validates with its Zod schema and returns an object with `_name` (stripped before sending to the API) and `type` plus field-specific props.

The `_name` internal property carries the field key through the type system; `buildSchema()` strips it and uses it as the object key.

### Package

Published as `@jimdrury/storyblok-component-schema` on npm. Component files import from this package (`import { nestable, text } from '@jimdrury/storyblok-component-schema'`). The package also provides a CLI binary (`storyblok-component-schema plan` / `storyblok-component-schema apply`).

### Docs

User-facing documentation lives in `docs/content/docs` and is rendered by the Fumadocs app in `docs/`. The app is served at `/docs/storyblok-component-schema` as a child microfrontend of `jimdrury-website`.

### Code style (Biome)

- Single quotes, semicolons, trailing commas, 2-space indent, 80-char line width.
- Objects and arrays always expand to multiple lines (`expand: "always"`).
- `import type` required for type-only imports (`useImportType: error`).
- Node built-ins must use the `node:` protocol.
