<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import DetailSource, { type DetailSourceChange } from '../blocks/detail-source.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const route = useRoute()
  const name = computed(() => String(route.params.name ?? ''))
  const saving = ref(false)

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The files could not load. The server did not answer.'
      : ''
  )
  const files = computed(() => (state.value ? [] : undefined))

  const onSave = (_event: MouseEvent, changes: DetailSourceChange[]) => {
    if (saving.value) return
    saving.value = true
    setTimeout(() => {
      saving.value = false
      const label = changes.length === 1 ? changes[0].path : `${changes.length} files`
      toast.success(`${label} saved.`, { closable: true })
    }, 700)
  }
</script>

<template>
  <DetailSource
    :files="files"
    :name="name"
    :error="error"
    :loading="loading"
    :saving="saving"
    @retry="refresh(clear)"
    @save="onSave"
  />
</template>
