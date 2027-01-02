import type { Task } from '../../domain/task'
import type { Question } from '../use-item-actions'

export function cancelQuestion({ title }: Task): Question {
  return {
    kind: 'cancel',
    title: `Отменить «${title}»?`,
    text: 'Вернуть задачу в работу будет нельзя. Баллы за неё не начислятся.',
    action: 'Отменить задачу',
    failure: 'Не удалось отменить задачу',
  }
}

export function removeQuestion({ title, status }: Task): Question {
  return {
    kind: 'remove',
    title: `Удалить «${title}»?`,
    text:
      status === 'COMPLETED'
        ? 'Задача и её планы будут удалены. Полученные баллы и ответы рефлексии сохранятся.'
        : 'Задача и её планы будут удалены.',
    action: 'Удалить задачу',
    failure: 'Не удалось удалить задачу',
  }
}
