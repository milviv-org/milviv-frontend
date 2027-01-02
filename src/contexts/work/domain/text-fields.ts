import * as v from 'valibot'

export const TITLE_MAX = 255
const DESCRIPTION_MAX = 5000

/** Название и описание у задач, проектов и целей подчиняются одним правилам. */
export const textFields = {
  title: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Введите название'),
    v.maxLength(TITLE_MAX, `Название — не больше ${TITLE_MAX} символов`),
  ),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(DESCRIPTION_MAX, `Описание — не больше ${DESCRIPTION_MAX} символов`),
  ),
}
