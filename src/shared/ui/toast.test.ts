import { beforeEach, expect, it } from 'vitest'

import { toast, toastDuration } from './toast'

beforeEach(() => {
  toast.clear()
})

const titles = () => toast.items.value.filter((item) => item.isOpen).map((item) => item.title)
const show = (title: string) => {
  toast.show({ kind: 'info', title })
}

it('показывает не больше трёх, старые уступают новым', () => {
  ;['1', '2', '3', '4'].forEach(show)
  expect(titles()).toEqual(['2', '3', '4'])
})

it('не повторяет уведомление, которое уже на экране', () => {
  show('Нет связи')
  show('Нет связи')
  expect(titles()).toEqual(['Нет связи'])
})

it('после закрытия то же уведомление можно показать снова', () => {
  show('Нет связи')
  toast.close(toast.items.value[0]?.id ?? 0)
  expect(titles()).toEqual([])

  show('Нет связи')
  expect(titles()).toEqual(['Нет связи'])
})

it('ошибка не исчезает сама, а с кнопкой времени больше', () => {
  const action = { label: 'Вернуть', onSelect: () => undefined }
  expect(toastDuration({ kind: 'error', title: '' })).toBe(Infinity)
  expect(toastDuration({ kind: 'success', title: '', action })).toBeGreaterThan(
    toastDuration({ kind: 'success', title: '' }),
  )
})
