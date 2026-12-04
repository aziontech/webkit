<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const services = [
    { id: 1, label: 'Functions' },
    { id: 2, label: 'WAF' },
    { id: 3, label: 'Image Processor' }
  ]
  const morePages = [
    { id: 4, label: 'Cache' },
    { id: 5, label: 'Edge DNS' }
  ]

  const model = ref([[], []])
  const error = ref('Could not load the services.')
  const moreRows = ref(false)

  const onRetry = () => {
    error.value = ''
    model.value = [[...services], model.value[1]]
    moreRows.value = true
  }

  const onLoadMore = () => {
    model.value = [[...model.value[0], ...morePages], model.value[1]]
    moreRows.value = false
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
      :more-rows="moreRows"
      @retry="onRetry"
      @load-more="onLoadMore"
    >
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Source>

    <TransferList.Controls />

    <TransferList.Target
      title="Selected"
      empty-title="No services picked"
      empty-description="Move services here to add them to the application."
    >
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Target>
  </TransferList>
</template>
