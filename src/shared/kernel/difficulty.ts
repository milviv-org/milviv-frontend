/** Уровни по возрастанию ценности. Общий язык продукта: задачи, календарь, статистика. */
export const DIFFICULTIES = [
  'NOVICE',
  'APPRENTICE',
  'ADEPT',
  'EXPERT',
  'MASTER',
  'LEGENDARY',
] as const

export type Difficulty = (typeof DIFFICULTIES)[number]
