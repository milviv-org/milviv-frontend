import type { Difficulty } from '@/shared/kernel/difficulty'

const DEFAULT_POINTS: Readonly<Record<Difficulty, number>> = {
  NOVICE: 2,
  APPRENTICE: 3,
  ADEPT: 5,
  EXPERT: 8,
  MASTER: 10,
  LEGENDARY: 20,
}

export const defaultPoints = (difficulty: Difficulty): number => DEFAULT_POINTS[difficulty]
