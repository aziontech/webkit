<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { PAGE_COPY } from '../blocks/create-page.page-copy'
  import CreatePurgeForm, {
    type CreatePurgeValues
  } from '../blocks/create-page-create-purge-form.vue'
  import { useMockRequest } from '../lib/mock-request'

  const router = useRouter()
  const purge = useMockRequest(900)
  const started = ref(0)

  const onSubmit = (_event: Event, values: CreatePurgeValues) => {
    purge.run(() => {
      toast.success(PAGE_COPY.purgeStarted(values.arguments.length))
      started.value += 1
    })
  }
</script>

<template>
  <CreatePurgeForm
    :key="started"
    class="max-h-(--demo-viewport-height)"
    :loading="purge.loading.value"
    @submit="onSubmit"
    @cancel="router.push('/console')"
  />
</template>
