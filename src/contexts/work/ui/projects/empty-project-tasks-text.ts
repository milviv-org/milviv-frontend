import { isOpen, type WorkStatus } from '../../domain/status'
import type { StatusTab } from '../list-filters'

interface EmptyProjectTasks {
  readonly title: string
  readonly text: string
  /** Какую вкладку предложить. */
  readonly next?: { readonly tab: StatusTab; readonly action: string }
}

const OPEN_ACTIVE = { tab: 'active', action: 'Открыть активные' } as const
const OPEN_ALL = { tab: 'all', action: 'Открыть все' } as const

/** Добавить задачу можно кнопкой в заголовке раздела, поэтому здесь её не повторяем. */
export function emptyProjectTasks(tab: StatusTab, status: WorkStatus): EmptyProjectTasks {
  const canAdd = isOpen({ status })
  switch (tab) {
    case 'active':
      return {
        title: 'Активных задач нет',
        text: canAdd ? 'Добавьте следующий шаг проекта.' : 'В закрытый проект задачи не добавляют.',
        next: OPEN_ALL,
      }
    case 'completed':
      return {
        title: 'Выполненных пока нет',
        text: 'Отметьте задачу во вкладке «Активные» — она появится здесь с баллами.',
        next: OPEN_ACTIVE,
      }
    case 'cancelled':
      return {
        title: 'Отменённых задач нет',
        text: 'Сюда попадают задачи проекта, которые вы отменили.',
        next: OPEN_ALL,
      }
    case 'all':
      return {
        title: 'В проекте пока нет задач',
        text: canAdd
          ? 'Добавьте первую — сложность и прогресс появятся вместе с ней.'
          : 'В закрытый проект задачи не добавляют.',
      }
  }
}
