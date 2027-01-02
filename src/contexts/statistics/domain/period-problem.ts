import { lengthOf, type Period } from '@/shared/kernel/period'

/** За больший срок сервер сводку не считает. */
const MAX_DAYS = 366

export const findPeriodProblem = (period: Period): string | undefined =>
  lengthOf(period) > MAX_DAYS ? 'Период не может быть длиннее года' : undefined
