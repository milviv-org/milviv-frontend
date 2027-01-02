import { beforeEach, expect, it, vi } from 'vitest'

import { toast } from '@/shared/ui'

import { createTaskAlerts } from './task-alerts'

const sounds = { play: vi.fn() }
const notifications = { show: vi.fn() }
const openTask = vi.fn()
const alerts = createTaskAlerts({ sounds, notifications, openTask })
const task = { id: 't1', title: 'Врач', deadline: null, reminderAt: null }

beforeEach(() => {
  vi.resetAllMocks()
  toast.clear()
})

it('напоминает уведомлением браузера со звуком, нажатие открывает задачу', () => {
  notifications.show.mockReturnValue(true)
  alerts.remind(task)
  expect(sounds.play).toHaveBeenCalledWith('TASK_REMINDER')
  expect(toast.items.value).toEqual([])
  notifications.show.mock.calls[0]?.[0].onOpen()
  expect(openTask).toHaveBeenCalledWith('t1')
})

it('если браузер не смог, показывает напоминание в приложении', () => {
  notifications.show.mockReturnValue(false)
  alerts.remind(task)
  expect(toast.items.value).toMatchObject([{ title: 'Врач', action: { label: 'Открыть' } }])
})

it('о нескольких просроченных сообщает один раз', () => {
  alerts.overdue([task, { ...task, id: 't2' }])
  expect(sounds.play).toHaveBeenCalledOnce()
  expect(toast.items.value).toMatchObject([{ title: 'Просрочено: 2 задачи' }])
})
