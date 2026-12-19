import type {
  SchemaFormNode,
  SchemaFormSchema,
  SchemaFormType,
  SchemaFormUi,
  SchemaFormWidget
} from '../schema'
import { discriminatorOf } from './schema-choices'
import { isRecord } from './schema-paths'

const isStringMap = (schema: SchemaFormSchema) => {
  const extra = schema.additionalProperties
  return (
    !schema.properties &&
    isRecord(extra) &&
    resolveType(extra as SchemaFormSchema) === 'string' &&
    !Array.isArray(extra['enum'])
  )
}

export function resolveType(schema: SchemaFormSchema): SchemaFormType | undefined {
  if (schema.type) return schema.type
  if (schema.properties || discriminatorOf(schema)) return 'object'
  if (schema.items) return 'array'
  if (Array.isArray(schema.default)) return 'array'
  if (typeof schema.default === 'boolean') return 'boolean'
  if (typeof schema.default === 'number')
    return Number.isInteger(schema.default) ? 'integer' : 'number'
  if (schema.enum?.length || typeof schema.default === 'string') return 'string'
  return undefined
}

export const itemTypeOf = (schema: SchemaFormSchema): SchemaFormNode['itemType'] | null => {
  const items = schema.items
  if (!items) return 'string'
  const type = resolveType(items)
  if (type === 'number' || type === 'integer' || type === 'string') return type
  if (!type && !items.properties) return 'string'
  return null
}

const repeatable = (schema: SchemaFormSchema) =>
  isRecord(schema.items) &&
  resolveType(schema.items) === 'object' &&
  (isRecord(schema.items.properties) || Boolean(discriminatorOf(schema.items)))

const objectWidget = (schema: SchemaFormSchema): SchemaFormWidget => {
  if (schema.properties || discriminatorOf(schema)) return 'fieldset'
  return isStringMap(schema) ? 'map' : 'json'
}

const stringWidget = (schema: SchemaFormSchema): SchemaFormWidget => {
  if (schema.writeOnly === true || schema.format === 'password') return 'password'
  return schema['x-multiline'] === true || (schema.maxLength ?? 0) > 200 ? 'textarea' : 'input'
}

export function widgetOf(
  schema: SchemaFormSchema,
  type: SchemaFormType | undefined
): SchemaFormWidget {
  if (type === 'object') return objectWidget(schema)
  if (schema.enum?.length) return 'select'
  if (type === 'boolean') return 'switch'
  if (type === 'number' || type === 'integer') return 'number'
  if (type === 'array') return itemTypeOf(schema) && !schema.items?.enum ? 'list' : 'json'
  return type === 'string' ? stringWidget(schema) : 'json'
}

export const pickWidget = (
  natural: SchemaFormWidget,
  type: SchemaFormType | undefined,
  schema: SchemaFormSchema,
  ui: SchemaFormUi
): SchemaFormWidget => {
  if (natural === 'fieldset') return natural
  if (ui.options) return type === 'array' ? 'multiselect' : 'combobox'
  const asked = ui.widget
  if (!asked) return natural
  if (asked === 'repeat') return type === 'array' && repeatable(schema) ? 'repeat' : natural
  if (asked === 'map') return type === 'object' ? 'map' : natural
  return asked
}
