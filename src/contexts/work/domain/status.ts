/** Состояние задачи и проекта. У цели его нет. */
export type WorkStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'

/** Выполнить, завершить и отменить можно только активное, и это необратимо. */
export const isOpen = (item: { readonly status: WorkStatus }): boolean => item.status === 'ACTIVE'
