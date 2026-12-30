<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'

  import type { DataStreamRecord } from '../blocks/edit-resource.use-data-stream'
  import DataStreamPage from '../blocks/edit-resource-data-stream-page.vue'
  import { dataStream } from '../lib/data-stream'
  import { eventsOf } from '../lib/observe'

  const saving = ref(false)

  const onSubmit = (_event: Event, values: DataStreamRecord) => {
    saving.value = true
    setTimeout(() => {
      dataStream.value = values
      saving.value = false
      toast.success('The stream settings were saved.', { closable: true })
    }, 700)
  }
</script>

<template>
  <DataStreamPage
    :stream="dataStream"
    :events-href="eventsOf('stream', dataStream?.name ?? '')"
    :loading="saving"
    @submit="onSubmit"
  />
</template>
