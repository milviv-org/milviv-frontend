import { expect, it } from 'vitest'

import { parseIsoDate } from './iso-date'
import { lengthOf, monthOf, weekOf } from './period'

it('считает длину вместе с обоими концами', () => {
  expect(lengthOf(weekOf('2026-10-22'))).toBe(7)
  expect(lengthOf(monthOf('2028-02-10'))).toBe(29)
  expect(lengthOf({ from: '2026-10-22', to: '2026-10-22' })).toBe(1)
})

it.each(['2026-13-01', '2026-02-30', '22.10.2026', undefined, ['2026-10-22']])(
  'не принимает дату %s',
  (value) => {
    expect(parseIsoDate(value)).toBeNull()
  },
)
