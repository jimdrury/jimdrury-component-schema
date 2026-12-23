# Component Schema

A TypeScript DSL and CLI for managing Storyblok components as code.

This repository is a Turborepo with:

- [`packages/storyblok-component-schema`](./packages/storyblok-component-schema) — the published library and CLI
- [`docs`](./docs) — the Fumadocs documentation site

## Installation

```bash
npm install @jimdrury/storyblok-component-schema
# or
pnpm add @jimdrury/storyblok-component-schema
# or
yarn add @jimdrury/storyblok-component-schema
```

## Usage

Define components as plain `.ts` files, then use the CLI to preview and apply changes to your Storyblok space:

```ts
import { contentType, text, richtext } from '@jimdrury/storyblok-component-schema';

export default contentType({
    name: 'blog',
    display_name: 'Blog',
    schema: [
        text({ name: 'title', required: true }),
        richtext({ name: 'content' }),
    ],
});
```

Configure your project with a `.component-schema.yaml`:

```yaml
componentsDir: ./schema
storyblok:
  apiToken: "${STORYBLOK_API_TOKEN}"
  spaceId: "${STORYBLOK_SPACE_ID}"
```

Then run the CLI:

```bash
npx storyblok-component-schema plan     # preview changes
npx storyblok-component-schema apply    # apply to Storyblok
```

## Documentation

The docs site lives in [`docs/`](./docs) and is served at `/docs/storyblok-component-schema`.

```bash
pnpm --filter docs dev
```

Open [http://localhost:3000/docs/storyblok-component-schema](http://localhost:3000/docs/storyblok-component-schema).

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm lint
```

## [Contributing](./CONTRIBUTING.md)

## [License (MIT)](./LICENSE)
