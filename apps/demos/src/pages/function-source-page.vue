<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import DetailSource, {
    type DetailSourceChange,
    type DetailSourceView
  } from '../blocks/detail-source.vue'
  import FunctionNotFound from '../components/function-not-found.vue'
  import { useDemoState } from '../lib/demo-state'
  import { filesOf, findFunction, saveFiles } from '../lib/functions'
  import { useMockRequest, useMockSave } from '../lib/mock-request'

  const route = useRoute()
  const name = computed(() => String(route.params.name ?? ''))
  const record = computed(() => findFunction(name.value))
  const view = ref<DetailSourceView>('read')

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The files could not load. The server did not answer.'
      : ''
  )
  const files = computed(() => (state.value || !record.value ? [] : filesOf(record.value.id)))

  const { loading: saving, run: runSave } = useMockSave(700)

  const onSave = (_event: MouseEvent, changes: DetailSourceChange[]) =>
    runSave(() => {
      if (!record.value) return
      saveFiles(record.value.id, changes)
      view.value = 'read'
      const label = changes.length === 1 ? changes[0].path : `${changes.length} files`
      toast.success(`${label} saved.`, { closable: true })
    })
</script>

<template>
  <DetailSource
    v-if="record"
    :key="record.id"
    v-model:view="view"
    :files="files"
    :name="name"
    :error="error"
    :loading="loading"
    :saving="saving"
    @retry="refresh(clear)"
    @save="onSave"
  />
  <FunctionNotFound
    v-else
    :name="name"
  />
</template>
