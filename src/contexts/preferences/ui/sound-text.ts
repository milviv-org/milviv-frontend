import type { Component } from 'vue'
import IconAlarm from '~icons/lucide/alarm-clock'
import IconBan from '~icons/lucide/ban'
import IconBell from '~icons/lucide/bell'
import IconDone from '~icons/lucide/circle-check'
import IconPlus from '~icons/lucide/circle-plus'

import type { Sound, SoundEvent } from '../domain/sound'

export const SOUND_NAMES: Readonly<Record<Sound, string>> = {
  click: 'Щелчок',
  drop: 'Капля',
  bell: 'Колокольчик',
  coin: 'Монетка',
  fanfare: 'Фанфары',
  chord: 'Аккорд',
  knock: 'Тихий стук',
  gong: 'Гонг',
  bubble: 'Пузырь',
  chime: 'Звон',
}

export const EVENT_LABELS: Readonly<Record<SoundEvent, { title: string; icon: Component }>> = {
  TASK_CREATED: { title: 'Задача создана', icon: IconPlus },
  TASK_COMPLETED: { title: 'Задача выполнена', icon: IconDone },
  TASK_CANCELLED: { title: 'Задача отменена', icon: IconBan },
  TASK_REMINDER: { title: 'Напоминание', icon: IconBell },
  TASK_OVERDUE: { title: 'Задача просрочена', icon: IconAlarm },
}
