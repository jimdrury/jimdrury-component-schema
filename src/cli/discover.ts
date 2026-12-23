import fs from 'node:fs';
import { register } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import type { ComponentDefinition } from '../schema/component-definition';

const TS_EXTENSION_RESOLVE_HOOK = [
  'export async function resolve(specifier, context, nextResolve) {',
  '  try {',
  '    return await nextResolve(specifier, context);',
  '  } catch (error) {',
  '    if (error.code === "ERR_MODULE_NOT_FOUND" && specifier.startsWith(".")) {',
  '      try { return await nextResolve(specifier + ".ts", context); } catch {}',
  '    }',
  '    throw error;',
  '  }',
  '}',
].join('\n');

let resolveHookRegistered = false;

function ensureTsResolveHook(): void {
  if (resolveHookRegistered) {
    return;
  }
  resolveHookRegistered = true;
  register(
    `data:text/javascript,${encodeURIComponent(TS_EXTENSION_RESOLVE_HOOK)}`,
  );
}

function isComponentSourceFile(name: string): boolean {
  return (
    name.endsWith('.ts') &&
    !name.endsWith('.d.ts') &&
    !name.endsWith('.test.ts') &&
    !name.endsWith('.spec.ts')
  );
}

function collectTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (isComponentSourceFile(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractDefault(mod: Record<string, unknown>): unknown {
  let value = mod.default;
  if (
    value &&
    typeof value === 'object' &&
    '__esModule' in value &&
    'default' in value
  ) {
    value = (value as Record<string, unknown>).default;
  }
  return value;
}

function assertComponentDefinition(
  value: unknown,
  file: string,
): asserts value is ComponentDefinition {
  if (
    !value ||
    typeof value !== 'object' ||
    typeof (
      value as {
        name?: unknown;
      }
    ).name !== 'string' ||
    typeof (
      value as {
        schema?: unknown;
      }
    ).schema !== 'object' ||
    (
      value as {
        schema?: unknown;
      }
    ).schema === null
  ) {
    throw new Error(
      `Component file "${file}" must default-export an object with string "name" and object "schema"`,
    );
  }
}

function findNearestTsconfig(startDir: string): string | undefined {
  let currentDir = path.resolve(startDir);
  while (true) {
    const candidate = path.join(currentDir, 'tsconfig.json');
    if (fs.existsSync(candidate)) {
      return candidate;
    }

    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      return undefined;
    }
    currentDir = parentDir;
  }
}

export async function discoverComponents(
  componentsDir: string,
): Promise<ComponentDefinition[]> {
  ensureTsResolveHook();

  const files = collectTsFiles(componentsDir);
  const components: ComponentDefinition[] = [];
  const seenNames = new Map<string, string>();
  const tsconfigPath = findNearestTsconfig(componentsDir);
  const parentURL = pathToFileURL(
    path.join(componentsDir, '_resolver.ts'),
  ).href;

  for (const file of files) {
    const mod = await tsImport(file, {
      parentURL,
      tsconfig: tsconfigPath ?? false,
    });
    const value = extractDefault(mod as Record<string, unknown>);
    assertComponentDefinition(value, file);

    const previousFile = seenNames.get(value.name);
    if (previousFile) {
      throw new Error(
        `Duplicate component name "${value.name}" in "${previousFile}" and "${file}"`,
      );
    }
    seenNames.set(value.name, file);
    components.push(value);
  }

  return components;
}
