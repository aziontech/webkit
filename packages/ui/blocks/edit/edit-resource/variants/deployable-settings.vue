<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import { RESOURCE_COPY } from '../lib/resource-copy'
  import DeployableSettingsPage from '../parts/deployable-settings-page.vue'
  import type { DeployableDomainRow } from '../sample'

  const loading = ref(false)
  const deleting = ref(false)
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, 900)
    timers.add(timer)
  }

  const onSubmit = () => {
    loading.value = true
    later(() => (loading.value = false))
  }

  const onDelete = () => {
    deleting.value = true
    later(() => (deleting.value = false))
  }

  const onDomainRemove = (_event: MouseEvent, row: DeployableDomainRow) =>
    toast.success(RESOURCE_COPY.domainDeletedToast(row.domain))

  onScopeDispose(() => timers.forEach(clearTimeout))
</script>

<template>
  <DeployableSettingsPage
    :loading="loading"
    :deleting="deleting"
    @submit="onSubmit"
    @delete="onDelete"
    @domain-remove="onDomainRemove"
  />
</template>
