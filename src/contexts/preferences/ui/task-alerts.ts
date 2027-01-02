import { formatDeadline } from '@/shared/text/dates'
import { countOf } from '@/shared/text/number'
import { toast } from '@/shared/ui'

import type { Notifications, TaskAlerts } from '../application/ports'
import type { Sounds } from '../application/sounds'

interface TaskAlertsOptions {
  readonly sounds: Pick<Sounds, 'play'>
  readonly notifications: Pick<Notifications, 'show'>
  readonly openTask: (id: string) => void
}

/** Сообщает о задаче звуком, уведомлением браузера или, если его нет, внутри приложения. */
export function createTaskAlerts(options: TaskAlertsOptions): TaskAlerts {
  const { sounds, notifications, openTask } = options

  return {
    remind({ id, title, deadline }) {
      const text = deadline ? `Напоминание. Срок: ${formatDeadline(deadline)}` : 'Напоминание'
      const onOpen = () => openTask(id)
      sounds.play('TASK_REMINDER')
      if (notifications.show({ id, title, text, onOpen })) return
      toast.show({ kind: 'info', title, text, action: { label: 'Открыть', onSelect: onOpen } })
    },
    overdue(tasks) {
      const [first] = tasks
      if (!first) return
      sounds.play('TASK_OVERDUE')
      toast.show(
        tasks.length === 1
          ? { kind: 'info', title: 'Задача просрочена', text: first.title }
          : {
              kind: 'info',
              title: `Просрочено: ${countOf(tasks.length, ['задача', 'задачи', 'задач'])}`,
            },
      )
    },
  }
}
