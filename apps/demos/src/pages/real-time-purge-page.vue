<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import { PAGE_COPY } from '../blocks/create-page.page-copy'
  import CreatePurgeForm, {
    type CreatePurgeValues
  } from '../blocks/create-page-create-purge-form.vue'
  import { useSettledLeave } from '../lib/leave'
  import { useMockRequest } from '../lib/mock-request'

  const { leave } = useSettledLeave()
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
    account="name@example.com"
    :key="started"
    class="max-h-(--demo-viewport-height)"
    :loading="purge.loading.value"
    @submit="onSubmit"
    @cancel="leave('/console')"
  />
</template>
