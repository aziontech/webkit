<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import DetailSource, { type DetailSourceChange } from '../blocks/detail-source.vue'

  const route = useRoute()
  const name = computed(() => String(route.params.name ?? ''))
  const loading = ref(false)
  const saving = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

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
    :name="name"
    :loading="loading"
    :saving="saving"
    @retry="refresh"
    @save="onSave"
  />
</template>
