import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'

import type { FunctionCopy } from './edit-function.function-copy'
import type { FunctionEditorField, FunctionEditorService } from './edit-function.vue'

export const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
  const [{ default: EditorWorker }, { default: JsonWorker }, { default: TsWorker }] =
    await Promise.all([
      import('monaco-editor/editor/editor.worker?worker'),
      import('monaco-editor/languages/features/json/json.worker?worker'),
      import('monaco-editor/languages/features/typescript/ts.worker?worker')
    ])
  globalThis.MonacoEnvironment = {
    getWorker: (_id, label) => {
      if (label === 'json') return new JsonWorker()
      if (label === 'typescript' || label === 'javascript') return new TsWorker()
      return new EditorWorker()
    }
  }
  return await import('monaco-editor')
}

export const tabs = (copy: FunctionCopy) => [
  { value: 'code', label: copy.tabCode },
  { value: 'settings', label: copy.tabSettings }
]
export const documents = (copy: FunctionCopy) => [
  { label: copy.documentSource, value: 'code' },
  { label: copy.documentArguments, value: 'arguments' }
]
export const fieldTypes = (copy: FunctionCopy) => [
  { value: 'string', label: copy.fieldTypeText },
  { value: 'integer', label: copy.fieldTypeInteger },
  { value: 'number', label: copy.fieldTypeNumber },
  { value: 'boolean', label: copy.fieldTypeBoolean },
  { value: 'select', label: copy.fieldTypeChoice },
  { value: 'array', label: copy.fieldTypeList }
]
export const itemTypes = (copy: FunctionCopy) => [
  { value: 'string', label: copy.fieldTypeText },
  { value: 'integer', label: copy.fieldTypeInteger },
  { value: 'number', label: copy.fieldTypeNumber }
]

export const cleanSchema = JSON.stringify({ type: 'object', properties: {} }, null, 2)
export const emptyService: FunctionEditorService = {
  name: '',
  executionEnvironment: 'request',
  active: true,
  code: '',
  schema: cleanSchema
}

export const fieldTypeLabel = (copy: FunctionCopy, type: string) =>
  fieldTypes(copy).find((option) => option.value === type)?.label ?? type
export const itemTypeLabel = (copy: FunctionCopy, type: string) =>
  itemTypes(copy).find((option) => option.value === type)?.label ?? type
export const summary = (copy: FunctionCopy, field: FunctionEditorField) =>
  field.type === 'array'
    ? copy.listOfType(itemTypeLabel(copy, field.itemType))
    : fieldTypeLabel(copy, field.type)
export const fieldName = (copy: FunctionCopy, field: FunctionEditorField) =>
  field.key || copy.thisField

export const linesToList = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
export const listToLines = (list: unknown) => (Array.isArray(list) ? list.join('\n') : '')

export const resetForType = (field: FunctionEditorField) => {
  for (const constraint of ['minLength', 'maxLength', 'pattern', 'minimum', 'maximum'] as const) {
    field[constraint] = ''
  }
  if (field.type !== 'select') field.options = []
  if (field.type === 'boolean') field.default = false
  else if (field.type === 'array') field.default = []
  else field.default = typeof field.default === 'string' ? field.default : ''
}

export const emptyField = (id: string): FunctionEditorField => ({
  id,
  key: '',
  type: 'string',
  title: '',
  description: '',
  required: false,
  default: '',
  minLength: '',
  maxLength: '',
  pattern: '',
  minimum: '',
  maximum: '',
  options: [],
  itemType: 'string'
})

export const plainCopy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T
