import type { HttpClient } from '@/shared/http/http-client'

import type { ProgressCatalog } from '../application/ports'
import type { Progress } from '../domain/progress'
import { readAll } from '@/shared/http/read-pages'

interface ProgressDto {
  active: number
  completed: number
  cancelled: number
  overdue: number
  pointsEarned: number
  /** `null` — неотменённых задач нет. */
  progressPercent: number | null
}

export function createHttpProgressCatalog(http: HttpClient): ProgressCatalog {
  return {
    async projects(signal) {
      type Dto = { projectId: string; progress: ProgressDto }
      const items = await readAll<Dto>(http, '/statistics/projects', { signal })
      return new Map(items.map((item) => [item.projectId, toProgress(item.progress)]))
    },
    async goals(signal) {
      type Dto = { goalId: string; projects: number; progress: ProgressDto }
      const items = await readAll<Dto>(http, '/statistics/goals', { signal })
      return new Map(
        items.map(({ goalId, projects, progress }) => [
          goalId,
          { ...toProgress(progress), projects },
        ]),
      )
    },
  }
}

const toProgress = (dto: ProgressDto): Progress => ({
  active: dto.active,
  completed: dto.completed,
  cancelled: dto.cancelled,
  overdue: dto.overdue,
  pointsEarned: dto.pointsEarned,
  percent: dto.progressPercent ?? 0,
})
