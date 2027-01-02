import {
  type FilteringProperty,
  operatorsOf,
  type ParsedFilterText,
  parseFilterText,
  type PropertyFilterOperator,
  type PropertyFilterOption
} from '../../../../composables/use-collection/lib/property-filter'

const same = (a: string, b: string): boolean => a.toLocaleLowerCase() === b.toLocaleLowerCase()

const isEquality = (operator: PropertyFilterOperator): boolean =>
  operator === '=' || operator === '!='

export const optionNamed = (
  options: readonly PropertyFilterOption[],
  operator: PropertyFilterOperator,
  text: string
): PropertyFilterOption | undefined =>
  options.find((option) => option.value === text) ??
  (isEquality(operator)
    ? options.find((option) => same(option.label ?? option.value, text))
    : undefined)

export const typedValue = (
  options: readonly PropertyFilterOption[],
  operator: PropertyFilterOperator,
  text: string
): string =>
  (
    optionNamed(options, operator, text) ??
    (isEquality(operator) ? options.find((option) => same(option.value, text)) : undefined)
  )?.value ?? text

export const parseDraft = (text: string, properties: FilteringProperty[]): ParsedFilterText => {
  const parsed = parseFilterText(text, properties)
  const { property, operator, value } = parsed
  if (!property || operator || !value) return parsed
  return operatorsOf(property).some((op) => op.startsWith(value))
    ? parsed
    : { value: text.trimStart() }
}
