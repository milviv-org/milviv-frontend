import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'

export const HIDDEN_PASSWORD_MAX = 64
const LENGTH_HINT = `Пароль — от 4 до ${HIDDEN_PASSWORD_MAX} символов`

/**
 * Пароль уходит на сервер HTTP-заголовком, а в заголовке русские буквы и пробелы по краям
 * передать нельзя. Поэтому разрешаем только то, что дойдёт без изменений.
 */
const PasswordSchema = v.pipe(
  v.string(),
  v.nonEmpty('Введите пароль'),
  v.regex(/^[!-~]+$/, 'Только латинские буквы, цифры и знаки, без пробелов'),
  v.minLength(4, LENGTH_HINT),
  v.maxLength(HIDDEN_PASSWORD_MAX, LENGTH_HINT),
)

const UnlockSchema = v.object({ password: PasswordSchema })

/** Смену подтверждает пароль аккаунта: так же восстанавливают забытый пароль скрытых наград. */
export interface PasswordChange {
  readonly newPassword: string
  readonly accountPassword: string
}

const ChangeSchema = v.object({
  newPassword: PasswordSchema,
  accountPassword: v.pipe(v.string(), v.nonEmpty('Введите пароль аккаунта')),
})

/** Заведомо неверный пароль не отправляем: сервер считает попытки. */
export function parseHiddenPassword(password: string): string {
  return validOrThrow(v.safeParse(UnlockSchema, { password }, { abortPipeEarly: true })).password
}

export function parsePasswordChange(change: PasswordChange): PasswordChange {
  return validOrThrow(v.safeParse(ChangeSchema, change, { abortPipeEarly: true }))
}
