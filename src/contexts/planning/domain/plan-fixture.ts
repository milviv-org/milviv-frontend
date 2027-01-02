import type { Plan } from './plan'

/** План для тестов. */
export function createPlan(overrides: Partial<Plan> = {}): Plan {
  return {
    id: 'p1',
    taskId: null,
    title: 'Английский',
    description: null,
    schedule: { kind: 'once', date: '2026-10-22' },
    timeFrom: '19:00',
    timeTo: '20:00',
    createdOn: '2026-10-11',
    ...overrides,
  }
}
