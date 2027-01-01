const number = new Intl.NumberFormat('ru-RU')
const pluralRules = new Intl.PluralRules('ru-RU')

/** `1248` → `1 248` с неразрывным пробелом. */
export function formatNumber(value: number): string {
  return number.format(value)
}

/** `countOf(1248, ['балл', 'балла', 'баллов'])` → `1 248 баллов`. Формы — для 1, 2 и 5. */
export function countOf(value: number, forms: readonly [string, string, string]): string {
  const [one, few, many] = forms
  const rule = pluralRules.select(value)
  const form = rule === 'one' ? one : rule === 'few' ? few : many
  return `${formatNumber(value)} ${form}`
}
