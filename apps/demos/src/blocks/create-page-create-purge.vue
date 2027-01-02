<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onScopeDispose, ref } from 'vue'

  import { PAGE_COPY } from './create-page.page-copy'
  import { sampleAccount } from './create-page.sample'
  import CreatePurgeForm, { type CreatePurgeValues } from './create-page-create-purge-form.vue'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: CreatePurgeValues) => {
    loading.value = true
    timer = setTimeout(() => {
      loading.value = false
      toast.success(PAGE_COPY.purgeStarted(values.arguments.length))
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <CreatePurgeForm
    :account="sampleAccount"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
