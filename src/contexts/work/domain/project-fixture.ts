import type { Progress } from './progress'
import type { Project } from './project'

/** Проект и прогресс для тестов: указывают только то, что проверяют. */
export const createProject = (fields: Partial<Project> = {}): Project => ({
  id: 'p1',
  title: 'Грамматика',
  description: null,
  goalId: null,
  difficulty: null,
  status: 'ACTIVE',
  deadline: null,
  completedAt: null,
  version: 0,
  ...fields,
})

export const createProgress = (fields: Partial<Progress> = {}): Progress => ({
  active: 0,
  completed: 0,
  cancelled: 0,
  overdue: 0,
  pointsEarned: 0,
  percent: 0,
  ...fields,
})
