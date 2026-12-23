# Contributing

## Getting started

1. Fork and clone the repository.
2. Install [pnpm](https://pnpm.io/installation), then install dependencies:

```bash
pnpm install
```

3. Create `packages/storyblok-component-schema/.env.local` with your Storyblok credentials:

```
STORYBLOK_API_TOKEN=your-management-api-token
STORYBLOK_SPACE_ID=your-space-id
```

4. Run tests:

```bash
pnpm test
```

5. Start the docs site:

```bash
pnpm --filter docs dev
```

The docs app is a child microfrontend of `jimdrury-website`. Open [http://localhost:3001/docs/storyblok-component-schema](http://localhost:3001/docs/storyblok-component-schema).

## Development workflow

### Linting and formatting

This project uses [Biome](https://biomejs.dev) for linting and formatting:

```bash
# Check for lint and format issues
pnpm lint

# Auto-fix issues
pnpm lint:fix
```

### Running tests

```bash
# Single run
pnpm test

# Watch mode
pnpm test:watch
```

### Building

```bash
pnpm build
```

## CI/CD

Two GitHub Actions workflows automate quality checks and publishing. The docs site deploys to Vercel from the `docs` app.

### Pull requests (`ci.yml`)

Every pull request runs **lint**, **build**, and **test**. Test results are reported as a check on the PR.

### Merging to main (`deploy.yml`)

When a PR is merged to `main`:

1. **Lint & Test** -- verifies the code is clean.
2. **Release** -- release-please opens or updates a release PR from conventional commits on `main`.
3. **Publish** -- after that release PR is merged, the workflow builds and publishes `@jimdrury/storyblok-component-schema` to npm. Merges that do not create a release skip this job.

## Pull requests

1. Create a feature branch from `main`.
2. Make your changes in small, focused commits.
3. Make sure `pnpm lint` and `pnpm test` pass before pushing.
4. Open a pull request against `main` with a conventional commit title, for example `fix: handle empty restrictions`. Squash merges use the PR title, and release-please ignores titles it cannot parse.

## Reporting issues

If you find a bug or have a feature request, please [open an issue](https://github.com/jimdrury/jimdrury-component-schema/issues).
