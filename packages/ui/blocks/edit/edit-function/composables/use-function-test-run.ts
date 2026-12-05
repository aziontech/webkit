import { useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
import type { editor as MonacoEditor } from 'monaco-editor'
import { computed, type ComputedRef, onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

import type { FunctionEditorDocument, FunctionEditorTab } from '../edit-function.vue'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

export interface UseFunctionTestRunReturn {
  activeTab: Ref<FunctionEditorTab>
  activeDocument: Ref<FunctionEditorDocument>
  selectedSpan: Ref<string>
  resultsHeight: Ref<number>
  resultsExpanded: Ref<boolean>
  running: ComputedRef<boolean>
  saving: Readonly<Ref<boolean>>
  saveError: Readonly<Ref<string>>
  runTest: () => void
  onEditorReady: (editor: unknown) => Promise<void>
  onSubmit: () => void
  clearError: () => void
}

function useSimulatedSave() {
  const saving = ref(false)
  const saveError = ref('')
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(saveTimer))
  const onSubmit = () => {
    saveError.value = ''
    saving.value = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      if (globalThis.navigator?.onLine === false)
        saveError.value = 'Not saved. You are offline; check your connection and save again.'
      saving.value = false
    }, 900)
  }
  const clearError = () => {
    saveError.value = ''
  }
  return { saving: readonly(saving), saveError: readonly(saveError), onSubmit, clearError }
}

export function useFunctionTestRun(): UseFunctionTestRunReturn {
  const activeTab = ref<FunctionEditorTab>('code')
  const activeDocument = ref<FunctionEditorDocument>('code')
  const runStatus = ref('completed')
  const selectedSpan = ref('origin')
  const resultsHeight = ref(380)
  const resultsExpanded = ref(true)
  let runTimer: ReturnType<typeof setTimeout> | undefined

  const running = computed(() => runStatus.value === 'running')

  const runTest = () => {
    resultsExpanded.value = true
    activeDocument.value = 'code'
    selectedSpan.value = ''
    runStatus.value = 'running'
    clearTimeout(runTimer)
    runTimer = setTimeout(() => {
      runStatus.value = 'completed'
    }, 900)
  }

  onScopeDispose(() => clearTimeout(runTimer))
  useShortcuts({
    keys: 'meta+enter',
    label: 'Run test',
    group: 'Page',
    when: () => activeTab.value === 'code' && !running.value,
    handler: () => runTest()
  })
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  let runKey: MonacoEditor.IContextKey<boolean> | null = null
  watch(shortcutsEnabled, (enabled) => runKey?.set(enabled))
  let scopeDisposed = false
  onScopeDispose(() => {
    scopeDisposed = true
  })
  const onEditorReady = async (editor: unknown) => {
    const sourceEditor = editor as MonacoEditor.IStandaloneCodeEditor
    // The block can unmount, or the editor be disposed, while monaco-editor loads; creating a
    // context key on a disposed editor rejects ("AbstractContextKeyService has been disposed").
    let editorDisposed = false
    sourceEditor.onDidDispose(() => {
      editorDisposed = true
    })
    const { KeyCode, KeyMod } = await import('monaco-editor')
    if (scopeDisposed || editorDisposed) return
    runKey = sourceEditor.createContextKey('azionRunTestShortcut', shortcutsEnabled.value)
    sourceEditor.addCommand(
      KeyMod.CtrlCmd | KeyCode.Enter,
      () => {
        if (shortcutsEnabled.value && !running.value) runTest()
      },
      'azionRunTestShortcut'
    )
  }

  return {
    activeTab: writable(activeTab),
    activeDocument: writable(activeDocument),
    selectedSpan: writable(selectedSpan),
    resultsHeight: writable(resultsHeight),
    resultsExpanded: writable(resultsExpanded),
    running,
    runTest,
    onEditorReady,
    ...useSimulatedSave()
  }
}
