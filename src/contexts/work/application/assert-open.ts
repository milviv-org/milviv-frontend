import { AppError } from '@/shared/kernel/app-error'

import { isOpen } from '../domain/status'

/** Закрытое закрыть ещё раз нельзя. Сервер ответил бы тем же `CONFLICT`. */
export function assertOpen(item: Parameters<typeof isOpen>[0]): void {
  if (!isOpen(item)) throw new AppError('CONFLICT')
}
