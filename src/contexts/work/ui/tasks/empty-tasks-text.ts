import type { GoalRef, ProjectRef } from '../../domain/parents'
import type { StatusTab } from '../list-filters'

interface EmptyText {
  readonly title: string
  readonly text: string
}

export interface EmptyFilter {
  readonly project: ProjectRef | null
  readonly goal: GoalRef | null
  readonly text: string | null
}

const BY_TAB: Readonly<Record<StatusTab, EmptyText>> = {
  active: {
    title: 'Активных задач нет',
    text: 'Добавьте следующий шаг к цели.',
  },
  completed: {
    title: 'Выполненных пока нет',
    text: 'Отметьте задачу во вкладке «Активные» — она появится здесь вместе с полученными баллами.',
  },
  cancelled: {
    title: 'Отменённых задач нет',
    text: 'Сюда попадают задачи, которые вы отменили. Отменить можно только активную задачу.',
  },
  all: {
    title: 'Пока нет задач',
    text: 'Задача — один конкретный шаг к цели. Начните с самого простого.',
  },
}

const AMONG: Readonly<Record<StatusTab, string>> = {
  active: 'Среди активных нет задач',
  completed: 'Среди выполненных нет задач',
  cancelled: 'Среди отменённых нет задач',
  all: 'Нет задач',
}

export const emptyTabText = (tab: StatusTab): EmptyText => BY_TAB[tab]

/** «Среди отменённых нет задач проекта «Грамматика» в цели «Выучить английский» с текстом «времена».» */
export function emptyFilterText(tab: StatusTab, { project, goal, text }: EmptyFilter): EmptyText {
  const ofProject = project ? ` проекта «${project.title}»` : ''
  const ofGoal = goal ? ` в цели «${goal.title}»` : ''
  const withText = text ? ` с текстом «${text}»` : ''
  return {
    title: text ? 'Ничего не нашлось' : 'По этому фильтру задач нет',
    text: `${AMONG[tab]}${ofProject}${ofGoal}${withText}.`,
  }
}
