<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const services = [
    { id: 1, label: 'Functions' },
    { id: 2, label: 'WAF' },
    { id: 3, label: 'Image Processor' }
  ]

  const model = ref([[], [{ id: 4, label: 'Cache' }]])
  const error = ref('Could not load the services.')

  const onRetry = () => {
    error.value = ''
    model.value = [[...services], model.value[1]]
  }
</script>

<template>
  <TransferList
    v-model="model"
    item-key="id"
  >
    <TransferList.Source
      title="Available"
      :error="error"
      @retry="onRetry"
    >
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Source>

    <TransferList.Controls />

    <TransferList.Target title="Selected">
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Target>
  </TransferList>
</template>
