import { expect, it, vi } from 'vitest'

import { createPointsBalance } from './points-balance'
import type { PointsReader } from './ports'

const balance = vi.fn<PointsReader['balance']>()
const open = () => createPointsBalance({ balance }, { value: null })

it('при сбое оставляет прежнее значение', async () => {
  balance.mockResolvedValueOnce(120).mockRejectedValueOnce(new Error('сеть'))
  const rewards = open()

  await rewards.refresh()
  await rewards.refresh()
  expect(rewards.points.value).toBe(120)
})

it('ответ, пришедший после выхода, не показывает', async () => {
  let answer: (points: number) => void = vi.fn()
  balance.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
  const rewards = open()

  const refreshing = rewards.refresh()
  rewards.clear()
  answer(120)
  await refreshing
  expect(rewards.points.value).toBeNull()
})
