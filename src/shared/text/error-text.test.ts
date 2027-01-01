import { expect, it } from 'vitest'

import { AppError } from '../kernel/app-error'
import { errorText } from './error-text'

it('подбирает текст по коду', () => {
  expect(errorText(new AppError('NETWORK'))).toBe('Нет связи с сервером')
})

it('незнакомую ошибку не раскрывает пользователю', () => {
  expect(errorText(new Error('SQL: select * from users'))).toBe(
    'Что-то пошло не так, попробуйте ещё раз',
  )
})
