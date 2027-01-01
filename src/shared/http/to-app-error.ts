import { AppError, type AppErrorCode, type Violation } from '../kernel/app-error'

const CODE_BY_STATUS: Readonly<Record<number, AppErrorCode>> = {
  400: 'VALIDATION',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'TOO_MANY_REQUESTS',
}

interface ErrorBody {
  extension?: { errors?: Violation[] } | null
}

/** Переводит ответ сервера с ошибкой на язык приложения. */
export async function toAppError(response: Response): Promise<AppError> {
  const body = (await response.json().catch(() => null)) as ErrorBody | null
  const errors = body?.extension?.errors
  return new AppError(
    CODE_BY_STATUS[response.status] ?? 'UNEXPECTED',
    Array.isArray(errors) ? errors.map(({ field, message }) => ({ field, message })) : [],
  )
}
