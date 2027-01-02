import { AppError } from '../kernel/app-error'
import type { RefreshSession } from './session-refresher'
import { toAppError } from './to-app-error'

type QueryValue = string | number | null | undefined

export interface RequestOptions {
  /** Пустые значения не отправляются. */
  readonly query?: Readonly<Record<string, QueryValue>>
  readonly body?: unknown
  readonly headers?: Readonly<Record<string, string>>
  readonly signal?: AbortSignal
  /** Запрос не требует входа: 401 — это ответ по существу (неверный пароль), а не истёкший токен. */
  readonly anonymous?: boolean
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface HttpClient {
  request<T = void>(method: HttpMethod, path: string, options?: RequestOptions): Promise<T>
}

export interface HttpClientOptions {
  readonly baseUrl: string
  readonly refreshSession: RefreshSession
  readonly onSessionExpired: () => void
}

/** Обёртка над fetch: JSON, единые ошибки, одно обновление сессии на 401. */
export function createHttpClient(options: HttpClientOptions): HttpClient {
  const { baseUrl, refreshSession, onSessionExpired } = options

  return {
    async request<T>(method: HttpMethod, path: string, request: RequestOptions = {}): Promise<T> {
      const url = baseUrl + path + toQueryString(request.query)
      const startedAt = Date.now()
      let response = await send(method, url, request)

      if (response.status === 401 && !request.anonymous) {
        if ((await refreshSession(startedAt)) === 'refreshed') {
          response = await send(method, url, request)
        }
        if (response.status === 401) onSessionExpired()
      }

      if (!response.ok) throw await toAppError(response)
      return (response.status === 204 ? undefined : await response.json()) as T
    },
  }
}

async function send(
  method: HttpMethod,
  url: string,
  { body, headers, signal }: RequestOptions,
): Promise<Response> {
  try {
    return await fetch(url, {
      method,
      credentials: 'same-origin',
      cache: 'no-store', // Личные данные не должны остаться на диске.
      headers: { ...headers, ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (cause) {
    if (signal?.aborted) throw cause // Отмена — не ошибка сети.
    throw new AppError('NETWORK', [], { cause })
  }
}

function toQueryString(query: RequestOptions['query'] = {}): string {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    if (value !== null && value !== undefined) params.set(name, String(value))
  }
  return params.size > 0 ? `?${params}` : ''
}
