import type { IsoDate } from '@/shared/kernel/iso-date'
import { toast, useItemActions } from '@/shared/ui'

import type { ProjectRef } from '../../domain/parents'
import type { Task } from '../../domain/task'
import { draftOf } from '../../domain/task-draft'
import { useWork } from '../work-injection'

/** Переносит срок просроченной задачи на сегодня. */
export function useMoveToToday(today: () => IsoDate) {
  const { tasks } = useWork().commands
  const { busyId, run } = useItemActions()

  async function move(task: Task, project: ProjectRef | null) {
    // Срок задачи не позже срока проекта: без подсказки отказ сервера был бы непонятен.
    if (project?.deadline && project.deadline < today()) {
      const text = `Сначала перенесите срок проекта «${project.title}».`
      toast.show({ kind: 'error', title: 'Срок проекта уже прошёл', text })
      return
    }
    const draft = { ...draftOf(task), deadline: today() }
    const isMoved = await run(
      task.id,
      () => tasks.update(task, draft, project),
      'Не удалось перенести задачу',
    )
    if (isMoved) toast.show({ kind: 'success', title: 'Срок перенесён на сегодня' })
  }

  return { busyId, move }
}
