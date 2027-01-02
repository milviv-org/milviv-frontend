import type { HttpClient } from '@/shared/http/http-client'
import { readPage } from '@/shared/http/read-pages'

import type { PointsHistory } from '../application/ports'
import type { PointsEntry } from '../domain/points-entry'

interface PointsEntryDto {
  id: number
  kind: 'TASK_COMPLETED' | 'REWARD_REDEEMED'
  amount: number
  reason: string
  taskId: string | null
  rewardId: string | null
  createdAt: string
}

const PAGE_SIZE = 20

export function createHttpPointsHistory(http: HttpClient): PointsHistory {
  return {
    async list(page, signal) {
      const request = { page, size: PAGE_SIZE, signal }
      const { items, hasNext } = await readPage<PointsEntryDto>(http, '/points/history', request)
      return { items: items.map(toEntry), hasNext }
    },
  }
}

const toEntry = (dto: PointsEntryDto): PointsEntry => ({
  id: dto.id,
  kind: dto.kind === 'TASK_COMPLETED' ? 'task' : 'reward',
  amount: dto.amount,
  title: titleFrom(dto),
  sourceId: dto.taskId ?? dto.rewardId,
  createdAt: dto.createdAt,
})

const TITLE_PREFIX = {
  TASK_COMPLETED: 'Task completed: ',
  REWARD_REDEEMED: 'Reward redeemed: ',
} as const

/** Отдельного поля с названием в API нет. У скрытой награды вместо него «Hidden reward redeemed». */
function titleFrom({ kind, reason }: PointsEntryDto): string | null {
  const prefix = TITLE_PREFIX[kind]
  return reason.startsWith(prefix) ? reason.slice(prefix.length) : null
}
