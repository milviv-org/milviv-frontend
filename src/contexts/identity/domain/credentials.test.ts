import { expect, it } from 'vitest'

import { isAppError } from '@/shared/kernel/app-error'

import { parseCredentials, parseRegistration, type Registration } from './credentials'

const valid = { name: 'Анна', email: 'anna@example.ru', password: 'milviv2026' }

function violations(parse: () => unknown) {
  try {
    parse()
    return []
  } catch (error) {
    if (!isAppError(error, 'VALIDATION')) throw error
    return error.violations
  }
}

it('убирает пробелы вокруг имени и email, пароль не трогает', () => {
  expect(
    parseRegistration({ name: ' Анна ', email: ' anna@example.ru ', password: ' milviv ' }),
  ).toEqual({ name: 'Анна', email: 'anna@example.ru', password: ' milviv ' })
})

it('при входе не раскрывает требования к паролю', () => {
  expect(parseCredentials({ email: valid.email, password: '123' }).password).toBe('123')
  expect(violations(() => parseCredentials({ email: '', password: '' }))).toEqual([
    { field: 'email', message: 'Введите email' },
    { field: 'password', message: 'Введите пароль' },
  ])
})

it.each<[string, Partial<Registration>, { field: string; message: string }]>([
  ['пустое имя', { name: '  ' }, { field: 'name', message: 'Введите имя' }],
  ['длинное имя', { name: 'а'.repeat(101) }, { field: 'name', message: 'не больше 100' }],
  ['неполный email', { email: 'anna@example' }, { field: 'email', message: 'Проверьте email' }],
  ['короткий пароль', { password: 'milviv' }, { field: 'password', message: 'сейчас 6' }],
  ['длинный пароль', { password: 'a'.repeat(65) }, { field: 'password', message: 'сейчас 65' }],
  [
    'пароль длиннее 72 байт',
    { password: 'п'.repeat(40) },
    { field: 'password', message: 'слишком длинный' },
  ],
])('отклоняет: %s', (_, change, { field, message }) => {
  expect(violations(() => parseRegistration({ ...valid, ...change }))).toEqual([
    { field, message: expect.stringContaining(message) },
  ])
})
