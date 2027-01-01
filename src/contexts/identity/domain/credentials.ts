import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'

export interface Credentials {
  readonly email: string
  readonly password: string
}

export interface Registration extends Credentials {
  readonly name: string
}

const PASSWORD_MIN = 8
const PASSWORD_MAX = 64
/** Предел bcrypt на сервере: буква кириллицы занимает 2 байта. */
const PASSWORD_MAX_BYTES = 72

const EMAIL_HINT = 'Проверьте email — например, name@example.ru'

/** Проверка намеренно мягкая: существование адреса всё равно подтвердит только сервер. */
const Email = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('Введите email'),
  v.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, EMAIL_HINT),
  v.maxLength(255, EMAIL_HINT),
)

const passwordLength = ({ received }: { received: string }) =>
  `Пароль — от ${PASSWORD_MIN} до ${PASSWORD_MAX} символов, сейчас ${received}`

const CredentialsSchema = v.object({
  email: Email,
  // Требования к паролю при входе не раскрываем.
  password: v.pipe(v.string(), v.nonEmpty('Введите пароль')),
})

const RegistrationSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Введите имя'),
    v.maxLength(100, 'Имя — не больше 100 символов'),
  ),
  email: Email,
  password: v.pipe(
    v.string(),
    v.nonEmpty('Введите пароль'),
    v.minLength(PASSWORD_MIN, passwordLength),
    v.maxLength(PASSWORD_MAX, passwordLength),
    v.maxBytes(PASSWORD_MAX_BYTES, 'Пароль слишком длинный, сократите его'),
  ),
})

/** Одно поле — одна ошибка: первая. */
const FIRST_ISSUE = { abortPipeEarly: true }

export function parseCredentials(input: Credentials): Credentials {
  return validOrThrow(v.safeParse(CredentialsSchema, input, FIRST_ISSUE))
}

export function parseRegistration(input: Registration): Registration {
  return validOrThrow(v.safeParse(RegistrationSchema, input, FIRST_ISSUE))
}
