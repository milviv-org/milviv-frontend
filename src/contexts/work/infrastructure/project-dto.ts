import type { Difficulty } from '@/shared/kernel/difficulty'
import type { IsoDate } from '@/shared/kernel/iso-date'

import type { Project } from '../domain/project'
import type { ProjectDraft } from '../domain/project-draft'
import type { WorkStatus } from '../domain/status'

export interface ProjectDto {
  id: string
  title: string
  description: string | null
  goalId: string | null
  calculatedDifficulty: Difficulty | null
  status: WorkStatus
  deadline: IsoDate | null
  completedAt: string | null
  version: number
}

export function toProject(dto: ProjectDto): Project {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    goalId: dto.goalId,
    difficulty: dto.calculatedDifficulty,
    status: dto.status,
    deadline: dto.deadline,
    completedAt: dto.completedAt,
    version: dto.version,
  }
}

/** PUT заменяет проект целиком, поэтому всегда отправляем все поля. */
export function toProjectBody({ title, description, deadline, goalId }: ProjectDraft) {
  return { title, description: description || null, deadline, goalId }
}
