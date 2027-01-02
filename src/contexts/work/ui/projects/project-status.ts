import type { WorkStatus } from '../../domain/status'

interface StatusView {
  readonly name: string
  readonly tone: 'accent' | 'success' | 'neutral'
}

export const PROJECT_STATUS: Readonly<Record<WorkStatus, StatusView>> = {
  ACTIVE: { name: 'Активен', tone: 'accent' },
  COMPLETED: { name: 'Завершён', tone: 'success' },
  CANCELLED: { name: 'Отменён', tone: 'neutral' },
}
