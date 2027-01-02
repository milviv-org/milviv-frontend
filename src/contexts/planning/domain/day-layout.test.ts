import { expect, it } from 'vitest'

import { layoutDay, scaleOf } from './day-layout'
import { createPlan } from './plan-fixture'

/** `plan('a 09:00 10:00')` */
const plan = (text: string) => {
  const [id = '', timeFrom = '', timeTo = ''] = text.split(' ')
  return createPlan({ id, timeFrom, timeTo })
}
/** `a 1/2` — план «a» на втором месте из двух, `+2 2/3` — два плана не поместились. */
const layout = (...plans: string[]) =>
  layoutDay(plans.map(plan)).map(
    (block) =>
      `${block.kind === 'plan' ? block.plan.id : `+${block.count}`} ${block.slot}/${block.slots}`,
  )

it('шкала по умолчанию 7–22 и раздвигается до целого часа', () => {
  expect(scaleOf([])).toEqual({ from: 7, to: 22 })
  expect(scaleOf([plan('a 06:30 07:15'), plan('b 22:00 22:15')])).toEqual({ from: 6, to: 23 })
})

it('планы встык не делят ширину', () => {
  expect(layout('a 09:00 10:00', 'b 10:00 11:00')).toEqual(['a 0/1', 'b 0/1'])
})

it('пересекающиеся стоят рядом, освободившееся место занимает следующий', () => {
  expect(layout('a 09:00 12:00', 'b 09:30 10:00', 'c 10:30 11:00', 'd 13:00 14:00')).toEqual([
    'a 0/2',
    'b 1/2',
    'c 1/2',
    'd 0/1',
  ])
})

it('три помещаются, из четырёх видны два и «+2»', () => {
  const three = ['a 09:00 11:00', 'b 09:00 10:30', 'c 09:30 10:00']
  expect(layout(...three)).toEqual(['a 0/3', 'b 1/3', 'c 2/3'])
  expect(layout(...three, 'd 09:45 12:00')).toEqual(['a 0/3', 'b 1/3', '+2 2/3'])
  expect(layoutDay([...three, 'd 09:45 12:00'].map(plan)).at(-1)).toMatchObject({
    from: 570,
    to: 720,
  })
})

it('короткие планы занимают полчаса и не накрывают соседей', () => {
  expect(layout('a 09:00 09:15', 'b 09:15 09:30')).toEqual(['a 0/2', 'b 1/2'])
  expect(layoutDay([plan('a 23:45 23:55')])).toMatchObject([{ from: 1410, to: 1440 }])
})
