<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const morePages = [
    { id: 4, label: 'Cache' },
    { id: 5, label: 'Edge DNS' }
  ]

  const model = ref([
    [
      { id: 1, label: 'Functions' },
      { id: 2, label: 'WAF' },
      { id: 3, label: 'Image Processor' }
    ],
    []
  ])
  const moreRows = ref(true)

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
      :more-rows="moreRows"
      @load-more="onLoadMore"
    >
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Source>

    <TransferList.Controls />

    <TransferList.Target title="Selected">
      <template #item="{ item }">{{ item.label }}</template>
    </TransferList.Target>
  </TransferList>
</template>
