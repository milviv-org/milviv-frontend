import { expect, it } from 'vitest'

import { AppError, isAppError, validOrThrow } from './app-error'

it('возвращает проверенные данные', () => {
  expect(validOrThrow({ success: true, output: 'Читать' })).toBe('Читать')
})

it('превращает нарушения в ошибку VALIDATION', () => {
  const issues = [{ path: [{ key: 'title' }], message: 'Введите название' }]
  expect(() => validOrThrow({ success: false, issues })).toThrow(
    expect.objectContaining({
      code: 'VALIDATION',
      violations: [{ field: 'title', message: 'Введите название' }],
    }),
  )
})

it('различает ошибки по коду', () => {
  const error = new AppError('CONFLICT')
  expect(isAppError(error)).toBe(true)
  expect(isAppError(error, 'CONFLICT')).toBe(true)
  expect(isAppError(error, 'NETWORK')).toBe(false)
  expect(isAppError(new Error('CONFLICT'), 'CONFLICT')).toBe(false)
})
