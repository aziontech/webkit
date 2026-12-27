<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { onBeforeUnmount, ref } from 'vue'

  import { useFunctionTestRun } from '../composables/use-function-test-run'
  import EditFunction from '../edit-function.vue'
  import { FUNCTION_COPY } from '../lib/function-copy'
  import FunctionTestRunPane from '../parts/function-test-run-pane.vue'
  import { sampleRun, sampleService } from '../sample'

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const testing = ref(false)
  const saving = ref(false)
  const saveError = ref('')
  let runTimer: ReturnType<typeof setTimeout> | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => {
    clearTimeout(runTimer)
    clearTimeout(saveTimer)
  })

  const {
    activeTab,
    activeDocument,
    selectedSpan,
    resultsHeight,
    resultsExpanded,
    running,
    runTest,
    onEditorReady
  } = useFunctionTestRun({
    running: testing,
    onRun: () => {
      testing.value = true
      runTimer = setTimeout(() => (testing.value = false), 900)
    }
  })

  selectedSpan.value = 'origin'

  const onSubmit = () => {
    saveError.value = ''
    saving.value = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      if (globalThis.navigator?.onLine === false) saveError.value = FUNCTION_COPY.offline
      saving.value = false
    }, 900)
  }

  const clearError = () => {
    saveError.value = ''
  }
</script>

<template>
  <EditFunction
    v-model:tab="activeTab"
    v-model:document="activeDocument"
    :service="sampleService"
    :saving="saving"
    :save-error="saveError"
    @submit="onSubmit"
    @discard="clearError"
    @editor-ready="onEditorReady"
  >
    <template #editor-actions>
      <span class="ms-auto flex">
        <Button
          variant="secondary"
          size="medium"
          icon="az az-play"
          :loading="running"
          :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          @click="runTest"
        >
          Run test
          <Kbd
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </Button>
      </span>
    </template>
    <template #code-panel>
      <ResizableHandle aria-label="Resize the test run" />
      <FunctionTestRunPane
        v-model:basis="resultsHeight"
        v-model:open="resultsExpanded"
        v-model:selected-key="selectedSpan"
        :running="running"
        :run="sampleRun"
      />
    </template>
  </EditFunction>
</template>
