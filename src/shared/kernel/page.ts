/** Часть списка. Общее число API не сообщает. */
export interface Page<Item> {
  readonly items: readonly Item[]
  readonly hasNext: boolean
}
