#!/usr/bin/env node

const originalEmit = process.emit;
// biome-ignore lint/suspicious/noExplicitAny: overriding process.emit requires loose types
(process as any).emit = (event: string, ...args: unknown[]) => {
  if (
    event === 'warning' &&
    (
      args[0] as {
        code?: string;
      }
    )?.code === 'MODULE_TYPELESS_PACKAGE_JSON'
  ) {
    return false;
  }
  return originalEmit.apply(process, [
    event,
    ...args,
  ] as Parameters<typeof originalEmit>);
};

import fs from 'node:fs';
import path from 'node:path';
import { stdin } from 'node:process';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import { applyPlan } from './cli/apply';
import { loadConfig } from './cli/config';
import { confirmApply } from './cli/confirm';
import { discoverComponents } from './cli/discover';
import { loadDotenv, loadEnv } from './cli/env';
import { formatApplyResult, formatPlan } from './cli/format';
import { computePlan } from './cli/plan';

const program = new Command();

function readPackageVersion(): string {
  const packagePath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    'package.json',
  );
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8')) as {
    version: string;
  };
  return pkg.version;
}

function resolveComponentsDir(optsDir?: string, configDir?: string): string {
  if (optsDir) {
    return path.resolve(optsDir);
  }
  if (configDir) {
    return path.resolve(configDir);
  }

  const schemaDir = path.resolve('./schema');
  if (fs.existsSync(schemaDir)) {
    return schemaDir;
  }

  return path.resolve('./components');
}

function reportCliError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
}

program
  .name('storyblok-component-schema')
  .description('Manage Storyblok components as code')
  .version(readPackageVersion());

program
  .command('plan')
  .description('Preview changes that would be applied to your Storyblok space')
  .option('--dir <path>', 'Path to components directory')
  .action(async (opts: { dir?: string }) => {
    try {
      loadDotenv();
      const config = loadConfig();
      const componentsDir = resolveComponentsDir(
        opts.dir,
        config.componentsDir,
      );
      const api = loadEnv(config);
      const localComponents = await discoverComponents(componentsDir);
      console.log(`Discovered ${localComponents.length} local component(s)`);
      console.log('Refreshing Storyblok state...');

      const plan = await computePlan(api, localComponents);
      console.log(formatPlan(plan));
    } catch (error) {
      reportCliError(error);
    }
  });

program
  .command('apply')
  .description('Apply changes to your Storyblok space')
  .option('--dir <path>', 'Path to components directory')
  .option('--yes', 'Apply changes without confirmation')
  .action(async (opts: { dir?: string; yes?: boolean }) => {
    try {
      loadDotenv();
      const config = loadConfig();
      const componentsDir = resolveComponentsDir(
        opts.dir,
        config.componentsDir,
      );
      const api = loadEnv(config);
      const localComponents = await discoverComponents(componentsDir);
      console.log(`Discovered ${localComponents.length} local component(s)`);
      console.log('Refreshing Storyblok state...');

      const plan = await computePlan(api, localComponents);
      console.log(formatPlan(plan));

      if (plan.actions.length === 0) {
        return;
      }

      await confirmApply({
        yes: Boolean(opts.yes),
        isTTY: Boolean(stdin.isTTY),
        localCount: localComponents.length,
        plan,
      });

      console.log('Applying...');
      console.log('');

      const result = await applyPlan(api, plan);
      console.log(formatApplyResult(result));

      if (result.failed.length > 0) {
        process.exitCode = 1;
      }
    } catch (error) {
      reportCliError(error);
    }
  });

program.parse();
