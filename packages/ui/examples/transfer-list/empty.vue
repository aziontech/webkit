<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const model = ref([
    [
      { id: 1, label: 'Functions' },
      { id: 2, label: 'WAF' },
      { id: 3, label: 'Image Processor' }
    ],
    []
  ])
</script>

<template>
  <TransferList
    v-model="model"
    item-key="id"
  >
    <TransferList.Source title="Available">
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
