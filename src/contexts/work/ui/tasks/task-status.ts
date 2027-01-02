import type { WorkStatus } from '../../domain/status'

interface StatusView {
  readonly name: string
  readonly tone: 'accent' | 'success' | 'neutral'
}

export const TASK_STATUS: Readonly<Record<WorkStatus, StatusView>> = {
  ACTIVE: { name: 'Активна', tone: 'accent' },
  COMPLETED: { name: 'Выполнена', tone: 'success' },
  CANCELLED: { name: 'Отменена', tone: 'neutral' },
}
