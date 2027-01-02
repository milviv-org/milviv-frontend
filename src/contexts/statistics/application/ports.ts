import type { Page } from '@/shared/kernel/page'
import type { Period } from '@/shared/kernel/period'

import type { GoalProgress, ProjectProgress, ProjectStatus } from '../domain/progress'
import type { Summary } from '../domain/summary'

export interface SummaryReader {
  read(period: Period, signal?: AbortSignal): Promise<Summary>
}

/** Страницы нумеруются с 1. */
export interface ProgressReader {
  /** `status === null` — все проекты. */
  projects(
    filter: { readonly status: ProjectStatus | null; readonly page: number },
    signal?: AbortSignal,
  ): Promise<Page<ProjectProgress>>
  goals(page: number, signal?: AbortSignal): Promise<Page<GoalProgress>>
}
