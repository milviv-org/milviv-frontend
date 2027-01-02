import type { Task } from '../domain/task'

export interface TaskQuestion {
  readonly title: string
  readonly text: string
  readonly action: string
  /** Заголовок уведомления, если сервер не смог. */
  readonly failure: string
}

export function cancelQuestion({ title }: Task): TaskQuestion {
  return {
    title: `Отменить «${title}»?`,
    text: 'Вернуть задачу в работу будет нельзя. Баллы за неё не начислятся.',
    action: 'Отменить задачу',
    failure: 'Не удалось отменить задачу',
  }
}

export function removeQuestion({ title, status }: Task): TaskQuestion {
  return {
    title: `Удалить «${title}»?`,
    text:
      status === 'COMPLETED'
        ? 'Задача и её планы будут удалены. Полученные баллы и ответы рефлексии сохранятся.'
        : 'Задача и её планы будут удалены.',
    action: 'Удалить задачу',
    failure: 'Не удалось удалить задачу',
  }
}
