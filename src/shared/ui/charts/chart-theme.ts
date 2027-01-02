import { useMutationObserver } from '@vueuse/core'
import { shallowRef } from 'vue'

/** Canvas не понимает CSS-переменные, поэтому значения токенов читаем сами. */
function readTheme() {
  const style = getComputedStyle(document.documentElement)
  const color = (name: string) => style.getPropertyValue(`--color-${name}`).trim()
  return {
    accent: color('accent'),
    accentHover: color('accent-hover'),
    success: color('success'),
    warning: color('warning'),
    neutral: color('border-strong'),
    border: color('border'),
    text: color('text'),
    muted: color('text-muted'),
    surface: color('surface'),
    font: style.getPropertyValue('--font-sans').trim(),
  }
}

export type ChartTheme = ReturnType<typeof readTheme>

/** Цвета текущей темы. После её смены график перерисуется. */
export function useChartTheme() {
  const theme = shallowRef(readTheme())
  useMutationObserver(
    document.documentElement,
    () => {
      theme.value = readTheme()
    },
    { attributes: true, attributeFilter: ['data-theme'] },
  )
  return theme
}

/** Общий вид подсказки: как у остальных подсказок приложения. */
export const tooltipOf = ({ text, surface, font }: ChartTheme) => ({
  backgroundColor: text,
  titleColor: surface,
  bodyColor: surface,
  titleFont: { family: font, weight: 600 as const },
  bodyFont: { family: font },
  displayColors: false,
  cornerRadius: 6,
  padding: 8,
  caretSize: 0,
})
