import type { Difficulty } from '../kernel/difficulty'

export const DIFFICULTY_NAMES: Readonly<Record<Difficulty, string>> = {
  NOVICE: 'Новичок',
  APPRENTICE: 'Ученик',
  ADEPT: 'Адепт',
  EXPERT: 'Эксперт',
  MASTER: 'Мастер',
  LEGENDARY: 'Легендарный',
}
