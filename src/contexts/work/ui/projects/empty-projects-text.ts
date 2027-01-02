import type { GoalRef } from '../../domain/parents'
import type { StatusTab } from '../list-filters'

interface EmptyText {
  readonly title: string
  readonly text: string
}

const BY_TAB: Readonly<Record<StatusTab, EmptyText>> = {
  active: {
    title: 'Активных проектов нет',
    text: 'Проект собирает задачи на пути к цели и показывает, сколько уже пройдено.',
  },
  completed: {
    title: 'Завершённых пока нет',
    text: 'Когда вы завершите проект, он появится здесь со всеми баллами за его задачи.',
  },
  cancelled: {
    title: 'Отменённых проектов нет',
    text: 'Сюда попадают проекты, которые вы отменили. Их задачи и баллы не пропадают.',
  },
  all: {
    title: 'Пока нет проектов',
    text: 'Проект собирает задачи на пути к цели и показывает, сколько уже пройдено.',
  },
}

const AMONG: Readonly<Record<StatusTab, string>> = {
  active: 'Среди активных нет проектов',
  completed: 'Среди завершённых нет проектов',
  cancelled: 'Среди отменённых нет проектов',
  all: 'Нет проектов',
}

export const emptyTabText = (tab: StatusTab): EmptyText => BY_TAB[tab]

/** `goal` — `null`, если список целей не загрузился или цель удалили. */
export function emptyGoalText(tab: StatusTab, goal: GoalRef | null): EmptyText {
  const ofGoal = goal ? ` цели «${goal.title}»` : ''
  return {
    title: 'По этому фильтру проектов нет',
    text: `${AMONG[tab]}${ofGoal}. Сбросьте фильтр, чтобы увидеть все.`,
  }
}
