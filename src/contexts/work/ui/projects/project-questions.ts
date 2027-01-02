import { countOf } from '@/shared/text/number'

import type { Progress } from '../../domain/progress'
import type { Project } from '../../domain/project'
import type { Question } from '../use-item-actions'

export function completeQuestion({ title }: Project, progress: Progress): Question {
  return {
    kind: 'complete',
    title: `Завершить проект «${title}»?`,
    text: `Проект перейдёт во вкладку «Завершённые», вернуть его в работу будет нельзя. ${whatHappensToTasks(progress)}`,
    action: 'Завершить проект',
    failure: 'Не удалось завершить проект',
  }
}

export function cancelQuestion({ title }: Project, progress: Progress): Question {
  return {
    kind: 'cancel',
    title: `Отменить проект «${title}»?`,
    text: `Проект перейдёт во вкладку «Отменённые», вернуть его в работу будет нельзя. ${whatHappensToTasks(progress)}`,
    action: 'Отменить проект',
    failure: 'Не удалось отменить проект',
  }
}

export function removeQuestion({ title }: Project): Question {
  return {
    kind: 'remove',
    title: `Удалить проект «${title}»?`,
    text: 'Задачи останутся, но без проекта. Их баллы и ответы рефлексии сохранятся.',
    action: 'Удалить проект',
    failure: 'Не удалось удалить проект',
  }
}

function whatHappensToTasks({ active }: Progress): string {
  if (active === 0) return 'Задачи и полученные баллы не изменятся.'
  const remaining = countOf(active, [
    'активная останется активной',
    'активные останутся активными',
    'активных останутся активными',
  ])
  return `Задачи не изменятся: ${remaining}, выполненные и полученные баллы — на месте.`
}
