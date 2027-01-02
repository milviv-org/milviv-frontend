import type { Difficulty } from '../domain/difficulty'

export const DIFFICULTY_NAMES: Readonly<Record<Difficulty, string>> = {
  NOVICE: 'Новичок',
  APPRENTICE: 'Ученик',
  ADEPT: 'Адепт',
  EXPERT: 'Эксперт',
  MASTER: 'Мастер',
  LEGENDARY: 'Легендарный',
}
