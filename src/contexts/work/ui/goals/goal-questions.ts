import type { Goal } from '../../domain/goal'
import type { Question } from '../use-item-actions'

export function removeQuestion({ title }: Goal): Question {
  return {
    kind: 'remove',
    title: `Удалить цель «${title}»?`,
    text: 'Проекты и задачи останутся, но без цели. Баллы и ответы рефлексии сохранятся.',
    action: 'Удалить цель',
    failure: 'Не удалось удалить цель',
  }
}
