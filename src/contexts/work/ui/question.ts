/** Вопрос перед действием с задачей, проектом или целью. Показывает его ActionConfirm. */
export interface Question {
  readonly kind: 'complete' | 'cancel' | 'remove'
  readonly title: string
  /** Последствия: что изменится, что останется. */
  readonly text: string
  readonly action: string
  /** Заголовок уведомления, если сервер не смог. */
  readonly failure: string
}
