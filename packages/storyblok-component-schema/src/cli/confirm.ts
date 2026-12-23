import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import type { Plan } from './plan';

export type ConfirmApplyOptions = {
  yes: boolean;
  isTTY: boolean;
  localCount: number;
  plan: Plan;
  prompt?: () => Promise<boolean>;
};

export function planHasDeletes(plan: Plan): boolean {
  return plan.actions.some((action) => action.action === 'delete');
}

export async function promptApplyConfirmation(): Promise<boolean> {
  const rl = readline.createInterface({
    input: stdin,
    output: stdout,
  });
  try {
    const answer = await rl.question('Apply these changes? [y/N] ');
    const normalized = answer.trim().toLowerCase();
    return normalized === 'y' || normalized === 'yes';
  } finally {
    rl.close();
  }
}

export async function confirmApply(
  options: ConfirmApplyOptions,
): Promise<void> {
  const hasDeletes = planHasDeletes(options.plan);

  if (options.localCount === 0 && hasDeletes && !options.yes) {
    throw new Error(
      'Refusing to apply: no local components were discovered, and the plan would delete remote resources. Pass --yes to override.',
    );
  }

  if (options.yes) {
    return;
  }

  if (!options.isTTY) {
    throw new Error(
      'Refusing to apply without --yes because stdin is not a TTY.',
    );
  }

  const prompt = options.prompt ?? promptApplyConfirmation;
  const confirmed = await prompt();
  if (!confirmed) {
    throw new Error('Apply cancelled.');
  }
}
