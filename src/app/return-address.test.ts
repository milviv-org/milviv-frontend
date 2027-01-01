import { expect, it } from 'vitest'

import { returnAddress, returnQuery } from './return-address'

const ORIGIN = 'https://milviv.ru'

it('возвращает на страницу приложения вместе с параметрами', () => {
  expect(returnAddress('/tasks?status=done', ORIGIN)).toBe('/tasks?status=done')
})

it.each([
  undefined,
  ['/tasks', '/goals'],
  '',
  'https://evil.ru/tasks',
  '//evil.ru',
  '/\\evil.ru',
  '/\t/evil.ru',
  'javascript:alert(1)',
  'https://milviv.ru.evil.ru',
])('вместо чужого адреса открывает главную: %j', (address) => {
  expect(returnAddress(address, ORIGIN)).toBe('/')
})

it('не даёт спрятать чужой сайт в пути', () => {
  expect(returnAddress('/.//evil.ru', ORIGIN)).toBe('/evil.ru')
})

it('главную в адрес страницы входа не пишет', () => {
  expect(returnQuery('/')).toEqual({})
  expect(returnQuery('/tasks')).toEqual({ returnTo: '/tasks' })
})
