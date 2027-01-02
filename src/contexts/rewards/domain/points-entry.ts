/** Запись истории: начисление за задачу или трата на награду. */
export interface PointsEntry {
  readonly id: number
  readonly kind: 'task' | 'reward'
  /** Начисление больше нуля, трата — меньше. */
  readonly amount: number
  /** Название на момент события. `null` — награда скрытая: её название в историю не пишут. */
  readonly title: string | null
  /** Задача или награда. `null` — её удалили или она скрыта. */
  readonly sourceId: string | null
  readonly createdAt: string
}
