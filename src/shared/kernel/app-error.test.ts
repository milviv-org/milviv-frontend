import { expect, it } from 'vitest'

import { AppError, assertValid, isAppError } from './app-error'

it('пропускает данные без нарушений', () => {
  expect(() => assertValid([])).not.toThrow()
})

it('превращает нарушения в ошибку VALIDATION', () => {
  const violations = [{ field: 'title', message: 'Введите название' }]
  expect(() => assertValid(violations)).toThrow(
    expect.objectContaining({ code: 'VALIDATION', violations }),
  )
})

it('различает ошибки по коду', () => {
  const error = new AppError('CONFLICT')
  expect(isAppError(error)).toBe(true)
  expect(isAppError(error, 'CONFLICT')).toBe(true)
  expect(isAppError(error, 'NETWORK')).toBe(false)
  expect(isAppError(new Error('CONFLICT'), 'CONFLICT')).toBe(false)
})
