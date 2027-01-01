import { expect, it } from 'vitest'

import { countOf } from './number'

it.each([
  [0, '0 баллов'],
  [1, '1 балл'],
  [3, '3 балла'],
  [11, '11 баллов'],
  [1_248, '1\u00A0248 баллов'],
  [1_251, '1\u00A0251 балл'],
])('%i — %s', (value, text) => {
  expect(countOf(value, ['балл', 'балла', 'баллов'])).toBe(text)
})
