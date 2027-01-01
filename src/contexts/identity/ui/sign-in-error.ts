import { isAppError } from '@/shared/kernel/app-error'
import { errorText } from '@/shared/text/error-text'

/** Причину отказа не уточняем: иначе по ответу можно узнать, чей email зарегистрирован. */
export function signInErrorText(error: unknown): string {
  if (isAppError(error, 'UNAUTHORIZED')) return 'Неверный email или пароль'
  if (isAppError(error, 'TOO_MANY_REQUESTS')) {
    return 'Слишком много попыток, попробуйте через 15 минут'
  }
  return errorText(error)
}
