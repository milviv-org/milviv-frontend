import { DAY_MINUTES, minutesOf } from './clock'
import type { Plan } from './plan'

/** Часы, которые видны на шкале: с `from` до `to`. */
export interface TimeScale {
  readonly from: number
  readonly to: number
}

/** По умолчанию 07:00–22:00. Ранние и поздние планы раздвигают шкалу до целого часа. */
export function scaleOf(plans: readonly Plan[]): TimeScale {
  const starts = plans.map(({ timeFrom }) => Math.floor(minutesOf(timeFrom) / 60))
  const ends = plans.map(({ timeTo }) => Math.ceil(minutesOf(timeTo) / 60))
  return { from: Math.min(7, ...starts), to: Math.max(22, ...ends) }
}

interface Box {
  /** Минуты с начала суток. */
  readonly from: number
  readonly to: number
  /** Какое место слева занимает и на сколько мест поделена ширина. */
  readonly slot: number
  readonly slots: number
}

export type DayBlock = Box &
  (
    | { readonly kind: 'plan'; readonly plan: Plan }
    /** Вместо планов, которым не хватило места: «+2». */
    | { readonly kind: 'more'; readonly count: number }
  )

const MAX_SLOTS = 3
/** Короткий план рисуем получасовым: иначе в нём не поместится текст. */
const MIN_LENGTH = 30

interface Placed {
  readonly plan: Plan
  readonly from: number
  readonly to: number
  readonly slot: number
}

/** Раскладывает планы дня: пересекающиеся встают рядом и делят ширину. */
export function layoutDay(plans: readonly Plan[]): DayBlock[] {
  const spans = plans
    .map((plan) => ({ plan, ...spanOf(plan) }))
    .sort((a, b) => a.from - b.from || b.to - a.to)
  return groupOverlapping(spans).flatMap(toBlocks)
}

function spanOf({ timeFrom, timeTo }: Plan) {
  const from = Math.min(minutesOf(timeFrom), DAY_MINUTES - MIN_LENGTH)
  return { from, to: Math.max(minutesOf(timeTo), from + MIN_LENGTH) }
}

/** Планы одной группы связаны пересечениями, пусть даже через соседа. */
function groupOverlapping(spans: readonly Omit<Placed, 'slot'>[]): Placed[][] {
  const groups: Placed[][] = []
  let slotEnds: number[] = []
  for (const span of spans) {
    if (span.from >= Math.max(0, ...slotEnds)) {
      groups.push([])
      slotEnds = []
    }
    const free = slotEnds.findIndex((end) => end <= span.from)
    const slot = free === -1 ? slotEnds.length : free
    slotEnds[slot] = span.to
    groups.at(-1)?.push({ ...span, slot })
  }
  return groups
}

function toBlocks(group: readonly Placed[]): DayBlock[] {
  const slots = Math.max(...group.map(({ slot }) => slot)) + 1
  const asPlan = (placed: Placed): DayBlock => ({
    ...placed,
    kind: 'plan',
    slots: Math.min(slots, MAX_SLOTS),
  })
  if (slots <= MAX_SLOTS) return group.map(asPlan)

  const last = MAX_SLOTS - 1
  const hidden = group.filter(({ slot }) => slot >= last)
  return [
    ...group.filter(({ slot }) => slot < last).map(asPlan),
    {
      kind: 'more',
      count: hidden.length,
      from: Math.min(...hidden.map(({ from }) => from)),
      to: Math.max(...hidden.map(({ to }) => to)),
      slot: last,
      slots: MAX_SLOTS,
    },
  ]
}
