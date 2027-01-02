import * as v from 'valibot'

import { validOrThrow } from '@/shared/kernel/app-error'
import { addDays, type IsoDate } from '@/shared/kernel/iso-date'

import { clockOf, DAY_MINUTES, minutesOf, type ClockTime } from './clock'
import type { Plan, PlanSchedule } from './plan'
import { weekdayIndex, weekdayOf, WEEKDAYS, type Weekday } from '@/shared/kernel/weekday'

/** Всё, что вводят в форме. Дата и дни хранятся оба, чтобы смена типа ничего не стирала. */
export interface PlanDraft {
  readonly title: string
  readonly description: string
  readonly kind: PlanSchedule['kind']
  readonly date: IsoDate | null
  readonly days: readonly Weekday[]
  readonly timeFrom: ClockTime
  readonly timeTo: ClockTime
  readonly taskId: string | null
}

/** Проверенный черновик. */
export type PlanFields = Pick<
  PlanDraft,
  'title' | 'description' | 'timeFrom' | 'timeTo' | 'taskId'
> & {
  readonly schedule: PlanSchedule
}

export const TITLE_MAX = 255
const DESCRIPTION_MAX = 5000

const DraftSchema = v.pipe(
  v.object({
    title: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty('Введите название'),
      v.maxLength(TITLE_MAX, `Название — не больше ${TITLE_MAX} символов`),
    ),
    description: v.pipe(
      v.string(),
      v.trim(),
      v.maxLength(DESCRIPTION_MAX, `Описание — не больше ${DESCRIPTION_MAX} символов`),
    ),
    kind: v.picklist(['once', 'weekly']),
    date: v.nullable(v.string()),
    days: v.array(v.picklist(WEEKDAYS)),
    timeFrom: v.string(),
    timeTo: v.string(),
    taskId: v.nullable(v.string()),
  }),
  // partialCheck работает и при ошибках в других полях: пользователь видит всё сразу.
  v.forward(
    v.partialCheck(
      [['kind'], ['date']],
      ({ kind, date }) => kind !== 'once' || date !== null,
      'Выберите дату',
    ),
    ['date'],
  ),
  v.forward(
    v.partialCheck(
      [['kind'], ['days']],
      ({ kind, days }) => kind !== 'weekly' || days.length > 0,
      'Выберите хотя бы один день',
    ),
    ['days'],
  ),
  v.forward(
    v.partialCheck(
      [['timeFrom'], ['timeTo']],
      ({ timeFrom, timeTo }) => timeFrom < timeTo,
      'Конец должен быть позже начала',
    ),
    ['timeTo'],
  ),
)

export const emptyPlanDraft: PlanDraft = {
  title: '',
  description: '',
  kind: 'once',
  date: null,
  days: [],
  timeFrom: '19:00',
  timeTo: '20:00',
  taskId: null,
}

export function planDraftOf(plan: Plan): PlanDraft {
  const { title, description, schedule, timeFrom, timeTo, taskId } = plan
  return {
    title,
    description: description ?? '',
    kind: schedule.kind,
    date: schedule.kind === 'once' ? schedule.date : null,
    days: schedule.kind === 'weekly' ? schedule.days : [],
    timeFrom,
    timeTo,
    taskId,
  }
}

export function parsePlanDraft(draft: PlanDraft): PlanFields {
  const { kind, date, days, ...fields } = validOrThrow(v.safeParse(DraftSchema, draft))
  const schedule: PlanSchedule = kind === 'once' && date ? { kind, date } : { kind: 'weekly', days }
  return { ...fields, schedule }
}

/** Меняет тип. Если второй режим ещё не заполняли, подставляет значение из первого. */
export function withKind(draft: PlanDraft, kind: PlanDraft['kind'], today: IsoDate): PlanDraft {
  const { date, days } = draft
  if (kind === 'weekly') {
    return { ...draft, kind, days: days.length || !date ? days : [weekdayOf(date)] }
  }
  return { ...draft, kind, date: date ?? nearestDate(days, today) }
}

/** Ближайший из дней недели, считая сегодняшний. */
function nearestDate(days: readonly Weekday[], today: IsoDate): IsoDate {
  const ahead = days.map((day) => (WEEKDAYS.indexOf(day) - weekdayIndex(today) + 7) % 7)
  return ahead.length ? addDays(today, Math.min(...ahead)) : today
}

/** Сдвигает начало, сохраняя длительность, пока план помещается в сутки. */
export function withStart(draft: PlanDraft, timeFrom: ClockTime): PlanDraft {
  const length = minutesOf(draft.timeTo) - minutesOf(draft.timeFrom)
  const end = minutesOf(timeFrom) + length
  const canShift = length > 0 && end < DAY_MINUTES
  return { ...draft, timeFrom, timeTo: canShift ? clockOf(end) : draft.timeTo }
}
