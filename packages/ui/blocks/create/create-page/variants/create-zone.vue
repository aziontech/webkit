<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import { PAGE_COPY } from '../lib/page-copy'
  import CreateZoneForm, { type CreateZoneValues } from '../parts/create-zone-form.vue'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: CreateZoneValues) => {
    loading.value = true
    timer = setTimeout(() => {
      loading.value = false
      toast.success(PAGE_COPY.zoneCreated(values.domain))
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <CreateZoneForm
    :loading="loading"
    @submit="onSubmit"
  />
</template>
