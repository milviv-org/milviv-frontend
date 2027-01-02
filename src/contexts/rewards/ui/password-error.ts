import { isAppError } from '@/shared/kernel/app-error'
import { errorText } from '@/shared/text/error-text'

export function passwordErrorText(error: unknown): string {
  return isAppError(error, 'TOO_MANY_REQUESTS')
    ? 'Слишком много попыток. Попробуйте через 15 минут.'
    : errorText(error)
}
