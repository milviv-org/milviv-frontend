import type { Page } from '../kernel/page'
import type { HttpClient } from './http-client'

interface ListResponse<Dto> {
  items: Dto[]
}

interface PageRequest {
  readonly query?: Readonly<Record<string, string | number | null>>
  readonly page: number
  readonly size: number
  readonly signal?: AbortSignal | undefined
}

/** Больше за один запрос API не отдаёт. */
const MAX_LIMIT = 100

/** API не сообщает общее число. Просим на один элемент больше: пришёл — есть следующая страница. */
export async function readPage<Dto>(
  http: HttpClient,
  path: string,
  { query, page, size, signal }: PageRequest,
): Promise<Page<Dto>> {
  const { items } = await http.request<ListResponse<Dto>>('GET', path, {
    query: { ...query, limit: size + 1, offset: (page - 1) * size },
    signal,
  })
  return { items: items.slice(0, size), hasNext: items.length > size }
}

export async function readAll<Dto>(
  http: HttpClient,
  path: string,
  { query, signal }: Pick<PageRequest, 'query' | 'signal'> = {},
): Promise<Dto[]> {
  const all: Dto[] = []
  for (;;) {
    const { items } = await http.request<ListResponse<Dto>>('GET', path, {
      query: { ...query, limit: MAX_LIMIT, offset: all.length },
      signal,
    })
    all.push(...items)
    if (items.length < MAX_LIMIT) return all
  }
}
