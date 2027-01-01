import { isAppError, type AppErrorCode } from '../kernel/app-error'

const TEXTS: Readonly<Record<AppErrorCode, string>> = {
  VALIDATION: 'Проверьте введённые данные',
  UNAUTHORIZED: 'Войдите снова, чтобы продолжить',
  FORBIDDEN: 'Недостаточно прав для этого действия',
  NOT_FOUND: 'Объект не найден — возможно, его удалили',
  CONFLICT: 'Данные изменились — обновите страницу',
  TOO_MANY_REQUESTS: 'Слишком много запросов, попробуйте позже',
  NETWORK: 'Нет связи с сервером',
  UNEXPECTED: 'Что-то пошло не так, попробуйте ещё раз',
}

/** Текст для пользователя. Сообщения сервера не показываем: они на разных языках. */
export function errorText(error: unknown): string {
  return TEXTS[isAppError(error) ? error.code : 'UNEXPECTED']
}
