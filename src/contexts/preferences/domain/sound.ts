/** О чём сообщает звук. Порядок — как на экране. */
export const SOUND_EVENTS = [
  'TASK_CREATED',
  'TASK_COMPLETED',
  'TASK_CANCELLED',
  'TASK_REMINDER',
  'TASK_OVERDUE',
] as const
export type SoundEvent = (typeof SOUND_EVENTS)[number]

/** Каталог звуков. Сервер хранит эти ключи, поэтому переименовывать их нельзя. */
export const SOUNDS = [
  'click',
  'drop',
  'bell',
  'coin',
  'fanfare',
  'chord',
  'knock',
  'gong',
  'bubble',
  'chime',
] as const
export type Sound = (typeof SOUNDS)[number]

export const DEFAULT_SOUNDS: Readonly<Record<SoundEvent, Sound>> = {
  TASK_CREATED: 'click',
  TASK_COMPLETED: 'coin',
  TASK_CANCELLED: 'knock',
  TASK_REMINDER: 'bell',
  TASK_OVERDUE: 'gong',
}

/** `null` — звук по умолчанию. */
export type SoundChoices = Readonly<Record<SoundEvent, Sound | null>>

export const NO_CHOICES: SoundChoices = {
  TASK_CREATED: null,
  TASK_COMPLETED: null,
  TASK_CANCELLED: null,
  TASK_REMINDER: null,
  TASK_OVERDUE: null,
}

export const soundOf = (choices: SoundChoices, event: SoundEvent): Sound =>
  choices[event] ?? DEFAULT_SOUNDS[event]
