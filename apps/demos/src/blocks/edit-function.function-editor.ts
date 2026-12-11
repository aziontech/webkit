import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'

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

export const tabs = [
  { value: 'code', label: 'Code' },
  { value: 'settings', label: 'Settings' }
]
export const documents = [
  { label: 'Source', value: 'code' },
  { label: 'Arguments', value: 'arguments' }
]
export const runtimeLabel = 'JavaScript'
export const argumentsText = (args: Record<string, unknown>) => JSON.stringify(args, null, 2)

export const ARGUMENTS_ERROR = 'Enter a JSON object, such as { "quality": 80 }, or {} for none.'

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
