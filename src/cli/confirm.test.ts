import { describe, expect, it, vi } from 'vitest';
import { confirmApply } from './confirm';
import type { Plan } from './plan';

function makePlan(overrides: Partial<Plan> = {}): Plan {
  return {
    actions: [],
    localComponents: [],
    remoteState: {
      components: [],
      folders: [],
      tags: [],
      folderPathToUuid: new Map(),
      folderPathToId: new Map(),
      tagNameToId: new Map(),
    },
    ...overrides,
  };
}

describe('confirmApply', () => {
  it('allows apply when --yes is set', async () => {
    await expect(
      confirmApply({
        yes: true,
        isTTY: false,
        localCount: 0,
        plan: makePlan({
          actions: [
            {
              action: 'delete',
              resourceType: 'component',
              name: 'orphan',
              remoteId: 1,
            },
          ],
        }),
      }),
    ).resolves.toBeUndefined();
  });

  it('refuses empty discovery deletes without --yes', async () => {
    await expect(
      confirmApply({
        yes: false,
        isTTY: true,
        localCount: 0,
        plan: makePlan({
          actions: [
            {
              action: 'delete',
              resourceType: 'component',
              name: 'orphan',
              remoteId: 1,
            },
          ],
        }),
      }),
    ).rejects.toThrow(
      'Refusing to apply: no local components were discovered, and the plan would delete remote resources. Pass --yes to override.',
    );
  });

  it('refuses non-TTY apply without --yes', async () => {
    await expect(
      confirmApply({
        yes: false,
        isTTY: false,
        localCount: 2,
        plan: makePlan({
          actions: [
            {
              action: 'create',
              resourceType: 'component',
              name: 'hero',
            },
          ],
        }),
      }),
    ).rejects.toThrow(
      'Refusing to apply without --yes because stdin is not a TTY.',
    );
  });

  it('prompts on a TTY and continues when confirmed', async () => {
    const prompt = vi.fn().mockResolvedValue(true);

    await expect(
      confirmApply({
        yes: false,
        isTTY: true,
        localCount: 1,
        plan: makePlan({
          actions: [
            {
              action: 'update',
              resourceType: 'component',
              name: 'hero',
              remoteId: 10,
            },
          ],
        }),
        prompt,
      }),
    ).resolves.toBeUndefined();

    expect(prompt).toHaveBeenCalledOnce();
  });

  it('cancels when the TTY prompt is declined', async () => {
    await expect(
      confirmApply({
        yes: false,
        isTTY: true,
        localCount: 1,
        plan: makePlan({
          actions: [
            {
              action: 'update',
              resourceType: 'component',
              name: 'hero',
              remoteId: 10,
            },
          ],
        }),
        prompt: async () => false,
      }),
    ).rejects.toThrow('Apply cancelled.');
  });
});
