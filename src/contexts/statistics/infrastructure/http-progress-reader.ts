import type { HttpClient } from '@/shared/http/http-client'
import { readPage } from '@/shared/http/read-pages'

import type { ProgressReader } from '../application/ports'
import type { Progress, ProjectStatus } from '../domain/progress'

/** На странице два таких списка рядом, поэтому короткие. */
const PAGE_SIZE = 8

interface ProgressDto {
  active: number
  completed: number
  progressPercent: number | null
}

interface ProjectDto {
  projectId: string
  title: string
  status: ProjectStatus
  progress: ProgressDto
}

interface GoalDto {
  goalId: string
  title: string
  projects: number
  progress: ProgressDto
}

export function createHttpProgressReader(http: HttpClient): ProgressReader {
  return {
    async projects({ status, page }, signal) {
      const request = { query: { status }, page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<ProjectDto>(http, '/statistics/projects', request)
      return {
        items: items.map(({ projectId, title, status, progress }) => ({
          id: projectId,
          title,
          status,
          progress: toProgress(progress),
        })),
        hasNext,
      }
    },
    async goals(page, signal) {
      const request = { page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<GoalDto>(http, '/statistics/goals', request)
      return {
        items: items.map(({ goalId, title, projects, progress }) => ({
          id: goalId,
          title,
          projects,
          progress: toProgress(progress),
        })),
        hasNext,
      }
    },
  }
}

const toProgress = ({ active, completed, progressPercent }: ProgressDto): Progress => ({
  done: completed,
  total: active + completed,
  percent: progressPercent,
})
