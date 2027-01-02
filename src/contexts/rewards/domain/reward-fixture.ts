import type { Reward } from './reward'

/** Награда для тестов. */
export function createReward(overrides: Partial<Reward> = {}): Reward {
  return {
    id: 'r1',
    title: 'Поход в кино',
    description: null,
    cost: 800,
    isHidden: false,
    version: 1,
    ...overrides,
  }
}
