---
name: install
description: >-
  Install and configure @jimdrury/storyblok-component-schema in a project.
  Use when the user wants to set up the package, create a config file,
  or connect to a Storyblok space.
---

# Install

Set up `@jimdrury/storyblok-component-schema` from npm. If the project
already depends on the package (from the registry, a vendored archive, or
a workspace link), keep its existing source and scripts unless the user
asks to change them.

## 1. Install the package

```bash
npm install @jimdrury/storyblok-component-schema
# or
pnpm add @jimdrury/storyblok-component-schema
# or
yarn add @jimdrury/storyblok-component-schema
```

## 2. Create a config file

Create `.component-schema.yaml` in the project root:

```yaml
componentsDir: ./schema
storyblok:
  apiToken: "${STORYBLOK_API_TOKEN}"
  spaceId: "${STORYBLOK_SPACE_ID}"
```

### Fields

| Field                | Type     | Default    | Description                                                                  |
| -------------------- | -------- | ---------- | ---------------------------------------------------------------------------- |
| `componentsDir`      | `string` | `./schema` if that directory exists, otherwise `./components` | Path to the directory containing component `.ts` files. |
| `storyblok.apiToken` | `string` | --         | Storyblok Management API token. Used from the config file only when `spaceId` is also set; otherwise the CLI reads `STORYBLOK_API_TOKEN`. |
| `storyblok.spaceId`  | `string` | --         | Target Storyblok space ID. Used from the config file only when `apiToken` is also set; otherwise the CLI reads `STORYBLOK_SPACE_ID`. |

All fields are optional. The CLI uses config credentials only when both `apiToken` and `spaceId` are set. Otherwise it reads both values from the environment.

### Environment variable interpolation

Values wrapped in `${...}` are resolved from environment variables at runtime. Variables from `.env` and `.env.local` are loaded automatically.

You can also use literal values:

```yaml
storyblok:
  apiToken: "${STORYBLOK_API_TOKEN}"
  spaceId: "12345"
```

## 3. Set up credentials

Create a `.env.local` file (add to `.gitignore`):

```
STORYBLOK_API_TOKEN=your-management-api-token
STORYBLOK_SPACE_ID=your-space-id
```

The API token must have write access to the Storyblok space.

## 4. Verify

```bash
npx storyblok-component-schema plan
```

This should connect to your Storyblok space and report the current state.

## GitHub Actions

Set `STORYBLOK_API_TOKEN` and `STORYBLOK_SPACE_ID` as repository secrets or variables.

## Resolution order

Configuration is resolved with the following precedence (highest wins):

1. **CLI flags** (`--dir`)
2. **Config file** (`.component-schema.yaml`)
3. **Environment variables** (`.env` / `.env.local`)
4. **Defaults** (`componentsDir: ./schema`, then `./components` if `./schema` does not exist)

## Checklist

- [ ] Package installed
- [ ] `.component-schema.yaml` created with `componentsDir`
- [ ] Storyblok credentials set (config file or `.env.local`)
- [ ] `npx storyblok-component-schema plan` runs successfully
