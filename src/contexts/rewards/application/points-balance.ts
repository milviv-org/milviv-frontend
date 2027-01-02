import type { PointsReader } from './ports'

export interface PointsBalance {
  /** `null` — баланс ещё не известен. */
  readonly points: { readonly value: number | null }
  /** При сбое остаётся прежнее значение: из-за баланса не стоит мешать работе. */
  refresh(): Promise<void>
  /** Сервер уже прислал новый баланс вместе с ответом на действие. */
  set(points: number): void
  /** Нужен при выходе: чужой баланс не должен остаться на экране. */
  clear(): void
}

/** `points` создаёт вызывающий: сценарию не важно, что за объектом следит Vue. */
export function createPointsBalance(
  reader: PointsReader,
  points: { value: number | null },
): PointsBalance {
  let controller = new AbortController()

  /** Ответ прежнего запроса больше не нужен: он устарел или относится к другому пользователю. */
  function restart(): AbortSignal {
    controller.abort()
    controller = new AbortController()
    return controller.signal
  }

  return {
    points,
    async refresh() {
      const signal = restart()
      const balance = await reader.balance(signal).catch(() => points.value)
      if (!signal.aborted) points.value = balance
    },
    set(value) {
      restart()
      points.value = value
    },
    clear() {
      restart()
      points.value = null
    },
  }
}
