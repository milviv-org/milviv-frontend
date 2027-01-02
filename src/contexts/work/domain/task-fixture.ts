import type { Task } from './task'

/** Задача для тестов: указываем только то, что важно проверке. */
export const createTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task-1',
  title: 'Выучить времена Simple',
  description: null,
  difficulty: 'EXPERT',
  points: 8,
  status: 'ACTIVE',
  overdue: false,
  startDate: null,
  deadline: null,
  reminderAt: null,
  completedAt: null,
  projectId: null,
  goalId: null,
  version: 0,
  ...overrides,
})
