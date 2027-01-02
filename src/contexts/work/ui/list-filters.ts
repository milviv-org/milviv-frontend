import { computed } from 'vue'
import { useRoute, useRouter, type LocationQuery } from 'vue-router'

import { SEARCH_MAX, type TaskFilter } from '../application/ports'
import type { WorkStatus } from '../domain/status'

export type StatusTab = 'active' | 'completed' | 'cancelled' | 'all'

const STATUS_BY_TAB: Readonly<Record<StatusTab, WorkStatus | null>> = {
  active: 'ACTIVE',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
  all: null,
}

export interface ListFilters extends Omit<TaskFilter, 'status'> {
  readonly tab: StatusTab
  readonly page: number
}

/** Адрес могли исправить руками, поэтому всё непонятное заменяем значением по умолчанию. */
export function parseFilters({ status, project, goal, q, page }: LocationQuery): ListFilters {
  return {
    tab: isTab(status) ? status : 'active',
    projectId: typeof project === 'string' && project ? project : null,
    goalId: typeof goal === 'string' && goal ? goal : null,
    text: typeof q === 'string' ? q.trim().slice(0, SEARCH_MAX) || null : null,
    page: Math.max(1, Math.trunc(Number(page)) || 1),
  }
}

/** В адрес пишем только то, что отличается от значений по умолчанию. */
export function toQuery({
  tab,
  projectId,
  goalId,
  text,
  page,
}: ListFilters): Record<string, string> {
  return {
    ...(tab !== 'active' && { status: tab }),
    ...(projectId && { project: projectId }),
    ...(goalId && { goal: goalId }),
    ...(text && { q: text }),
    ...(page > 1 && { page: String(page) }),
  }
}

export function toFilter({ tab, projectId, goalId, text }: ListFilters): TaskFilter {
  return { status: STATUS_BY_TAB[tab], projectId, goalId, text }
}

function isTab(value: unknown): value is StatusTab {
  return typeof value === 'string' && Object.hasOwn(STATUS_BY_TAB, value)
}

/**
 * Фильтры списков задач и проектов. Каждая страница берёт только свои поля.
 * Живут в адресе: ссылкой можно поделиться, а «Назад» возвращает прежний список.
 */
export function useListFilters() {
  const route = useRoute()
  const router = useRouter()
  const filters = computed(() => parseFilters(route.query))

  function apply(change: Partial<ListFilters>) {
    void router.push({
      query: toQuery({ ...filters.value, page: 1, ...change }),
      // Уточнение запроса — не новый шаг: иначе «Назад» пришлось бы нажимать на каждую паузу ввода.
      replace: Boolean(change.text && filters.value.text),
    })
  }

  const field = <Key extends keyof ListFilters>(key: Key) =>
    computed<ListFilters[Key]>({
      get: () => filters.value[key],
      set: (value) => apply({ [key]: value }),
    })

  return {
    filters,
    tab: field('tab'),
    projectId: field('projectId'),
    goalId: field('goalId'),
    text: field('text'),
    page: field('page'),
    clear: () => apply({ projectId: null, goalId: null, text: null }),
  }
}
