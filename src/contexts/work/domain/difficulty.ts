/** Уровни по возрастанию ценности. */
export const DIFFICULTIES = [
  'NOVICE',
  'APPRENTICE',
  'ADEPT',
  'EXPERT',
  'MASTER',
  'LEGENDARY',
] as const

export type Difficulty = (typeof DIFFICULTIES)[number]

const DEFAULT_POINTS: Readonly<Record<Difficulty, number>> = {
  NOVICE: 2,
  APPRENTICE: 3,
  ADEPT: 5,
  EXPERT: 8,
  MASTER: 10,
  LEGENDARY: 20,
}

export const defaultPoints = (difficulty: Difficulty): number => DEFAULT_POINTS[difficulty]
