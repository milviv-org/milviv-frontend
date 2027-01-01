/** Вариант в AppSelect, AppSegmented и AppTabs. */
export interface ChoiceOption<Value extends string = string> {
  readonly value: Value
  readonly label: string
  readonly disabled?: boolean
}

/** Reka UI сообщает выбранное значение как `unknown`. Возвращает его с настоящим типом. */
export function findValue<Value extends string>(
  options: readonly ChoiceOption<Value>[],
  value: unknown,
): Value | undefined {
  return options.find((option) => option.value === value)?.value
}
