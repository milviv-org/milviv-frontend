import { countOf } from '@/shared/text/number'

/** «из 9 задач» */
export const outOfTasks = (count: number) => `из ${countOf(count, ['задачи', 'задач', 'задач'])}`

export const activeTasks = (count: number) => countOf(count, ['активная', 'активные', 'активных'])

export const completedTasks = (count: number) =>
  countOf(count, ['выполнена', 'выполнены', 'выполнено'])

export const overdueTasks = (count: number) =>
  countOf(count, ['просрочена', 'просрочены', 'просрочено'])

export const cancelledTasks = (count: number) =>
  countOf(count, ['отменена', 'отменены', 'отменено'])

/** «+46 баллов», без начислений — «0 баллов» */
export const earnedPoints = (points: number) =>
  `${points ? '+' : ''}${countOf(points, ['балл', 'балла', 'баллов'])}`

export const projectCount = (count: number) =>
  count ? countOf(count, ['проект', 'проекта', 'проектов']) : 'Без проектов'
