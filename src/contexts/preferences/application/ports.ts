import type { Sound, SoundChoices, SoundEvent } from '../domain/sound'
import type { WatchedTask } from '../domain/watched-task'

export interface SoundRepository {
  read(signal?: AbortSignal): Promise<SoundChoices>
  /** `null` возвращает звук по умолчанию. Ответ — выбор для всех событий. */
  save(event: SoundEvent, sound: Sound | null): Promise<SoundChoices>
}

export interface SoundPlayer {
  /** Завершается, когда звук доиграл или его прервали. Новый звук прерывает прежний. */
  play(sound: Sound): Promise<void>
  stop(): void
}

/** `default` — браузер ещё не спрашивал, `unsupported` — уведомлений в нём нет. */
export type NotificationPermission = 'default' | 'granted' | 'denied' | 'unsupported'

export interface Notifications {
  permission(): NotificationPermission
  /** Показывает запрос браузера и ждёт ответа. */
  ask(): Promise<NotificationPermission>
  /** `false` — браузер показать уведомление не смог. */
  show(notification: NotificationMessage): boolean
  /** Нужно при выходе: в уведомлениях названия задач. */
  closeAll(): void
}

export interface NotificationMessage {
  /** Второе уведомление с тем же `id` заменяет первое. */
  readonly id: string
  readonly title: string
  readonly text: string
  readonly onOpen: () => void
}

/** Все активные задачи пользователя. */
export type ReadActiveTasks = (signal: AbortSignal) => Promise<readonly WatchedTask[]>

/** Как сообщить пользователю о задаче. */
export interface TaskAlerts {
  remind(task: WatchedTask): void
  overdue(tasks: readonly WatchedTask[]): void
}

export interface Tabs {
  /** Из всех вкладок работу получает одна. Закроется она — работа перейдёт к другой. */
  lead(signal: AbortSignal, work: () => void): void
  tellTasksChanged(): void
  onTasksChanged(handler: () => void, signal: AbortSignal): void
}
