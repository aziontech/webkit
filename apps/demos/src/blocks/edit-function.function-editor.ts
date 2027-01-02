import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'

import type { FunctionCopy } from './edit-function.function-copy'
import type { FunctionEditorService } from './edit-function.vue'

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
export const argumentsText = (args: Record<string, unknown>) => JSON.stringify(args, null, 2)

export const parseArguments = (text: string): Record<string, unknown> | null => {
  try {
    const value: unknown = JSON.parse(text.trim() || '{}')
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

export const emptyService: FunctionEditorService = {
  name: '',
  executionEnvironment: 'request',
  active: true,
  code: '',
  defaultArgs: {}
}
