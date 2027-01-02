import type { Summary } from './summary'

const none = { completed: 0, points: 0 }

/** Пустая сводка для тестов: указываем только то, что важно проверке. */
export const createSummary = (overrides: Partial<Summary> = {}): Summary => ({
  total: none,
  byDifficulty: {
    NOVICE: none,
    APPRENTICE: none,
    ADEPT: none,
    EXPERT: none,
    MASTER: none,
    LEGENDARY: none,
  },
  deadlines: { onTime: 0, late: 0, withoutDeadline: 0 },
  plan: { onPlannedDay: 0, earlier: 0, later: 0, unplanned: 0 },
  reschedules: { count: 0, tasks: 0 },
  byDay: [],
  byWeekday: {
    MONDAY: none,
    TUESDAY: none,
    WEDNESDAY: none,
    THURSDAY: none,
    FRIDAY: none,
    SATURDAY: none,
    SUNDAY: none,
  },
  ...overrides,
})
