export type RefreshOutcome = 'refreshed' | 'expired'

/** Окружение рефрешера: в браузере — browser-refresh-environment.ts, в тестах — фейк. */
export interface RefreshEnvironment {
  /** `POST /auth/refresh`. Сеть и 5xx — исключение: это не повод выходить из аккаунта. */
  callRefresh(): Promise<RefreshOutcome>
  /** Не даёт другим вкладкам обновлять сессию одновременно с этой. */
  withLock<T>(task: () => Promise<T>): Promise<T>
  /** Когда любая из вкладок последний раз обновила сессию, мс. */
  lastRefreshedAt(): number
  rememberRefresh(): void
}

/** Возвращает результат обновления; `requestStartedAt` — когда ушёл запрос, получивший 401. */
export type RefreshSession = (requestStartedAt: number) => Promise<RefreshOutcome>

/**
 * Refresh-токен одноразовый: второй параллельный запрос сервер примет за кражу и завершит сессию.
 * Внутри вкладки все ждут один промис, между вкладками — общую блокировку.
 */
export function createSessionRefresher(environment: RefreshEnvironment): RefreshSession {
  let inFlight: Promise<RefreshOutcome> | null = null

  async function refresh(requestStartedAt: number): Promise<RefreshOutcome> {
    return environment.withLock(async () => {
      // Пока ждали блокировку, сессию обновила другая вкладка — cookie уже свежие.
      if (environment.lastRefreshedAt() > requestStartedAt) return 'refreshed'

      const outcome = await environment.callRefresh()
      if (outcome === 'refreshed') environment.rememberRefresh()
      return outcome
    })
  }

  return (requestStartedAt) => {
    inFlight ??= refresh(requestStartedAt).finally(() => {
      inFlight = null
    })
    return inFlight
  }
}
