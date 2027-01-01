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

interface ValidationIssue {
  readonly message: string
  readonly path?: readonly { readonly key: unknown }[]
}

/** Так выглядит ответ `safeParse`. Сама библиотека проверки ядру не нужна. */
type ValidationResult<Output> =
  | { readonly success: true; readonly output: Output }
  | { readonly success: false; readonly issues: readonly ValidationIssue[] }

/** Возвращает проверенные данные или бросает `VALIDATION` с нарушениями по полям. */
export function validOrThrow<Output>(result: ValidationResult<Output>): Output {
  if (result.success) return result.output
  throw new AppError(
    'VALIDATION',
    result.issues.map(({ message, path = [] }) => ({
      field: path.map(({ key }) => String(key)).join('.'),
      message,
    })),
  )
}
