export type AppErrorCode =
  | 'VALIDATION'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'TOO_MANY_REQUESTS'
  | 'NETWORK'
  | 'UNEXPECTED'

/** Нарушенное правило. `field` — поле формы, `message` — готовый текст для пользователя. */
export interface Violation {
  readonly field: string
  readonly message: string
}

/**
 * Единственный вид ошибки, который видят application и ui.
 * Домен и сервер сообщают о неверных полях одинаково, поэтому форме не важно, кто нашёл ошибку.
 */
export class AppError extends Error {
  override readonly name = 'AppError'

  constructor(
    readonly code: AppErrorCode,
    readonly violations: readonly Violation[] = [],
    options?: ErrorOptions,
  ) {
    super(code, options)
  }
}

export function isAppError(error: unknown, code?: AppErrorCode): error is AppError {
  return error instanceof AppError && (code === undefined || error.code === code)
}

/** Бросает `VALIDATION`, если нарушено хотя бы одно правило. */
export function assertValid(violations: readonly Violation[]): void {
  if (violations.length > 0) throw new AppError('VALIDATION', violations)
}
