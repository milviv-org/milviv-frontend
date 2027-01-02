import type { IsoDate } from '@/shared/kernel/iso-date'
import { todayUtc } from '@/shared/kernel/iso-date'

import type { Project } from './project'
import { isOpen } from './status'
import type { Task } from './task'

/** Всё, что требует внимания сегодня или уже сделано. */
export interface TodayWork {
  /** Активные, срок сегодня. */
  readonly due: readonly Task[]
  /** Активные, срок прошёл. Сначала самые давние. */
  readonly overdue: readonly Task[]
  /** По времени выполнения. */
  readonly completed: readonly Task[]
  /** Активные проекты со сроком сегодня. */
  readonly projects: readonly Project[]
}

const GROUPS = ['due', 'overdue', 'completed'] as const
type Group = (typeof GROUPS)[number]

/** Где задаче место сегодня. `null` — нигде. */
function groupOf(task: Task, today: IsoDate): Group | null {
  if (task.completedAt) return todayUtc(new Date(task.completedAt)) === today ? 'completed' : null
  if (!isOpen(task) || !task.deadline || task.deadline > today) return null
  return task.deadline === today ? 'due' : 'overdue'
}

interface TodaySource {
  readonly active: readonly Task[]
  readonly completed: readonly Task[]
  readonly projects: readonly Project[]
}

export function createToday({ active, completed, projects }: TodaySource, today: IsoDate) {
  const inGroup = (group: Group) => active.filter((task) => groupOf(task, today) === group)
  return {
    due: inGroup('due'),
    overdue: inGroup('overdue').sort(by((task) => task.deadline)),
    completed: [...completed].sort(by((task) => task.completedAt)),
    projects,
  } satisfies TodayWork
}

/** Новая или изменённая задача: при смене срока переходит в другую группу или исчезает. */
export function placeTask(work: TodayWork, task: Task, today: IsoDate): TodayWork {
  const group = groupOf(task, today)
  if (!group) return withoutTask(work, task.id)
  if (work[group].some(({ id }) => id === task.id)) return replaceTask(work, task)
  const rest = withoutTask(work, task.id)
  return { ...rest, [group]: [...rest[group], task] }
}

/** Выполненная задача остаётся на месте: так видно, что с ней стало. */
export const replaceTask = (work: TodayWork, task: Task): TodayWork =>
  mapGroups(work, (tasks) => tasks.map((item) => (item.id === task.id ? task : item)))

export const withoutTask = (work: TodayWork, taskId: string): TodayWork =>
  mapGroups(work, (tasks) => tasks.filter(({ id }) => id !== taskId))

/** Баллы за всё выполненное сегодня, в какой бы группе ни стояла задача. */
export const pointsToday = (work: TodayWork): number =>
  GROUPS.flatMap((group) => work[group])
    .filter(({ status }) => status === 'COMPLETED')
    .reduce((sum, { points }) => sum + points, 0)

export const isFreeToday = ({ projects, ...work }: TodayWork): boolean =>
  !projects.length && GROUPS.every((group) => !work[group].length)

function mapGroups(work: TodayWork, change: (tasks: readonly Task[]) => readonly Task[]) {
  const { due, overdue, completed } = work
  return {
    ...work,
    due: change(due),
    overdue: change(overdue),
    completed: change(completed),
  }
}

/** Даты и моменты ISO-8601 сравниваются как строки. */
const by = (key: (task: Task) => string | null) => (a: Task, b: Task) =>
  (key(a) ?? '').localeCompare(key(b) ?? '')
