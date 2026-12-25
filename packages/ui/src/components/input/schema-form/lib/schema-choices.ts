import type { SchemaFormSchema } from '../schema'
import { isRecord } from './schema-paths'

export const discriminatorOf = (schema: SchemaFormSchema): string => {
  const discriminator = schema.discriminator
  if (!Array.isArray(schema.oneOf) || !isRecord(discriminator)) return ''
  const name = discriminator['propertyName']
  return typeof name === 'string' ? name : ''
}

interface ConstChoice {
  value: string | number
  title?: string
}

const constChoice = (option: unknown): ConstChoice | null => {
  if (!isRecord(option)) return null
  const value = option['const']
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const title = option['title']
  return typeof title === 'string' ? { value, title } : { value }
}

const constChoices = (schema: SchemaFormSchema): ConstChoice[] | null => {
  if (schema.enum?.length || discriminatorOf(schema) || !Array.isArray(schema.oneOf)) return null
  const choices = schema.oneOf.map(constChoice)
  return choices.length && choices.every((choice) => choice !== null) ? choices : null
}

export const withChoices = (schema: SchemaFormSchema): SchemaFormSchema => {
  const choices = constChoices(schema)
  if (!choices) return schema
  return {
    ...schema,
    oneOf: undefined,
    enum: choices.map((choice) => choice.value),
    'x-enum-labels': Object.fromEntries(
      choices.flatMap((choice) => (choice.title ? [[String(choice.value), choice.title]] : []))
    )
  }
}
