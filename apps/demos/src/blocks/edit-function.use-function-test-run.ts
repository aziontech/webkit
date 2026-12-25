import { useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
import type { editor as MonacoEditor } from 'monaco-editor'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onScopeDispose,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
import type { FunctionEditorDocument, FunctionEditorTab } from './edit-function.vue'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

/** Options of `useFunctionTestRun`. */
export interface UseFunctionTestRunOptions {
  /** Whether the app is running the test; Run test shows its loading state while it is. */
  running?: MaybeRefOrGetter<boolean>
  /** Called by Run test and Command Enter: the app runs the test and sets running. */
  onRun?: () => void
  /** Copy that names the shortcut. */
  copy?: MaybeRefOrGetter<FunctionCopy>
}

/** What `useFunctionTestRun` returns. */
export interface UseFunctionTestRunReturn {
  /** The open tab. */
  activeTab: Ref<FunctionEditorTab>
  /** The open editor document. */
  activeDocument: Ref<FunctionEditorDocument>
  /** The selected trace span. */
  selectedSpan: Ref<string>
  /** The height of the Test run pane. */
  resultsHeight: Ref<number>
  /** Whether the Test run pane is open. */
  resultsExpanded: Ref<boolean>
  /** Whether the app is running the test. */
  running: ComputedRef<boolean>
  /** Opens the pane on the source and asks the app to run the test. */
  runTest: () => void
  /** Binds Command Enter in the source editor. */
  onEditorReady: (editor: unknown) => Promise<void>
}

function useEditorRunShortcut(running: Readonly<Ref<boolean>>, runTest: () => void) {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  let runKey: MonacoEditor.IContextKey<boolean> | null = null
  watch(shortcutsEnabled, (enabled) => runKey?.set(enabled))
  let scopeDisposed = false
  onScopeDispose(() => {
    scopeDisposed = true
  })
  const onEditorReady = async (editor: unknown) => {
    const sourceEditor = editor as MonacoEditor.IStandaloneCodeEditor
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
  return onEditorReady
}

export function useFunctionTestRun(
  options: UseFunctionTestRunOptions = {}
): UseFunctionTestRunReturn {
  const copy = options.copy ?? FUNCTION_COPY
  const activeTab = ref<FunctionEditorTab>('code')
  const activeDocument = ref<FunctionEditorDocument>('code')
  const selectedSpan = ref('origin')
  const resultsHeight = ref(380)
  const resultsExpanded = ref(true)

  const running = computed(() => toValue(options.running) ?? false)

  const runTest = () => {
    if (running.value) return
    resultsExpanded.value = true
    activeDocument.value = 'code'
    selectedSpan.value = ''
    options.onRun?.()
  }

  useShortcuts({
    keys: 'meta+enter',
    label: toValue(copy).runTest,
    group: toValue(copy).shortcutGroup,
    when: () => activeTab.value === 'code' && !running.value,
    handler: () => runTest()
  })
  const onEditorReady = useEditorRunShortcut(running, runTest)

  return {
    activeTab: writable(activeTab),
    activeDocument: writable(activeDocument),
    selectedSpan: writable(selectedSpan),
    resultsHeight: writable(resultsHeight),
    resultsExpanded: writable(resultsExpanded),
    running,
    runTest,
    onEditorReady
  }
}
