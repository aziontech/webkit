<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { hasUnsavedChanges } from '@aziontech/ui/use-leave-guard'
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import EditFunction, {
    type FunctionEditorService,
    type FunctionEditorTab,
    type FunctionEditorValues
  } from '../blocks/edit-function.vue'
  import { useFunctionPage } from '../lib/function-page'

  const route = useRoute()
  const { record, saving, dirtyTab, save } = useFunctionPage()

  const tab = computed<FunctionEditorTab>(() =>
    route.name === 'function-settings' ? 'settings' : 'code'
  )

  const service = computed<FunctionEditorService>(() => {
    const { name, executionEnvironment, active, code, defaultArgs } = record.value
    return { name, executionEnvironment, active, code, defaultArgs }
  })

  onMounted(() => {
    watch(
      hasUnsavedChanges,
      (dirty) => {
        dirtyTab.value = dirty ? tab.value : ''
      },
      { immediate: true }
    )
  })
  onBeforeUnmount(() => {
    dirtyTab.value = ''
  })

  const onSubmit = (_event: Event, values: FunctionEditorValues) => save(values)
</script>

<template>
  <EditFunction
    :tab="tab"
    :service="service"
    :saving="saving"
    :page-tabs="false"
    @discard="toast.info('Changes discarded.')"
    @submit="onSubmit"
  />
</template>
