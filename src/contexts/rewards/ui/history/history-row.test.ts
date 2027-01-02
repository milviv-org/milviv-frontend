import { expect, it } from 'vitest'

import type { PointsEntry } from '../../domain/points-entry'
import { createReward } from '../../domain/reward-fixture'
import { toHistoryDays } from './history-row'

const NOW = new Date(2026, 9, 22, 12)
const entry = (overrides: Partial<PointsEntry> = {}): PointsEntry => ({
  id: 1,
  kind: 'reward',
  amount: -800,
  title: 'Поход в кино',
  sourceId: 'r1',
  createdAt: new Date(2026, 9, 22, 9, 5).toISOString(),
  ...overrides,
})
const rowOf = (...args: Parameters<typeof toHistoryDays>) => toHistoryDays(...args)[0]?.rows[0]

it('делит записи по дням', () => {
  const yesterday = new Date(2026, 9, 21, 23, 59).toISOString()
  const days = toHistoryDays([entry(), entry({ id: 2, createdAt: yesterday })], [], NOW)
  expect(days.map(({ heading, rows }) => [heading, rows[0]?.time])).toEqual([
    ['Сегодня, 22 октября', '09:05'],
    ['Вчера, 21 октября', '23:59'],
  ])
})

it('скрытую награду называет, только пока она видна', () => {
  const hidden = entry({ title: null })
  const reward = createReward({ title: 'Массаж', isHidden: true })
  expect(rowOf([hidden], [reward], NOW)).toMatchObject({ icon: 'hidden', title: 'Массаж' })

  const closed = rowOf([entry({ title: null, sourceId: null })], [], NOW)
  expect(closed).toMatchObject({ icon: 'hidden', text: 'Получена скрытая награда' })
  expect(closed).not.toHaveProperty('title')
  expect(closed).not.toHaveProperty('to')
})

it('у переименованной награды оставляет имя на момент получения', () => {
  const renamed = createReward({ title: 'Кинотеатр' })
  expect(rowOf([entry()], [renamed], NOW)).toMatchObject({
    title: 'Поход в кино',
    to: { name: 'rewards', hash: '#reward-r1' },
  })
})

it('на удалённое не ссылается', () => {
  const reward = rowOf([entry({ sourceId: null })], [], NOW)
  const task = rowOf([entry({ kind: 'task', sourceId: null })], [], NOW)
  expect(reward).toMatchObject({ title: 'Поход в кино', note: 'награда удалена' })
  expect(task).toMatchObject({ title: 'Поход в кино', note: 'задача удалена' })
  expect(reward).not.toHaveProperty('to')
})
