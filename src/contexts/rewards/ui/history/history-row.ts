import type { RouteLocationRaw } from 'vue-router'

import { formatDayHeading } from '@/shared/text/dates'
import { toLocalTime } from '@/shared/kernel/local-time'

import type { PointsEntry } from '../../domain/points-entry'
import type { Reward } from '../../domain/reward'
import { rewardLink } from '../rewards-address'

/** Запись истории, как её видит пользователь. */
export interface HistoryRow {
  readonly id: number
  readonly amount: number
  readonly time: string
  readonly icon: 'task' | 'reward' | 'hidden'
  /** «Задача выполнена:» */
  readonly text: string
  readonly title?: string
  /** Нет, если объект удалили: название остаётся, открывать нечего. */
  readonly to?: RouteLocationRaw
  /** «награда удалена» */
  readonly note?: string
}

interface HistoryDay {
  readonly date: string
  readonly heading: string
  readonly rows: readonly HistoryRow[]
}

/** `rewards` — награды, которые видны сейчас. По ним узнаём имя скрытой: в истории его нет. */
export function toHistoryDays(
  entries: readonly PointsEntry[],
  rewards: readonly Reward[],
  now = new Date(),
): HistoryDay[] {
  const today = toLocalTime(now).date
  const rowsByDate = new Map<string, HistoryRow[]>()
  for (const entry of entries) {
    const { date, time } = toLocalTime(entry.createdAt)
    const rows = rowsByDate.get(date) ?? []
    rowsByDate.set(date, rows)
    const source = entry.kind === 'task' ? taskSource(entry) : rewardSource(entry, rewards)
    rows.push({ id: entry.id, amount: entry.amount, time, ...source })
  }
  return Array.from(rowsByDate, ([date, rows]) => ({
    date,
    heading: formatDayHeading(date, today),
    rows,
  }))
}

type Source = Omit<HistoryRow, 'id' | 'amount' | 'time'>

function taskSource({ sourceId, title }: PointsEntry): Source {
  const base = { icon: 'task', text: 'Задача выполнена:', title: title ?? 'без названия' } as const
  return sourceId
    ? { ...base, to: { name: 'task', params: { id: sourceId } } }
    : { ...base, note: 'задача удалена' }
}

function rewardSource({ sourceId, title }: PointsEntry, rewards: readonly Reward[]): Source {
  const reward = rewards.find(({ id }) => id === sourceId)
  if (reward?.isHidden) {
    return { icon: 'hidden', text: 'Награда:', title: reward.title, to: rewardLink(reward.id) }
  }
  if (title === null) return { icon: 'hidden', text: 'Получена скрытая награда' }
  return {
    icon: 'reward',
    text: 'Награда:',
    title,
    ...(reward && { to: rewardLink(reward.id) }),
    ...(!sourceId && { note: 'награда удалена' }),
  }
}
