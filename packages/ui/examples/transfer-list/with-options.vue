<script setup>
  import TransferList from '@aziontech/ui/transfer-list'
  import { ref } from 'vue'

  const options = [
    { value: 'functions', label: 'Functions' },
    { value: 'waf', label: 'WAF' },
    { value: 'image-processor', label: 'Image Processor' },
    { value: 'cache', label: 'Cache' }
  ]

  const picked = ref(['cache'])
</script>

<template>
  <TransferList
    v-model:target-keys="picked"
    :options="options"
  >
    <TransferList.Source title="Available" />
    <TransferList.Controls />
    <TransferList.Target title="Selected" />
  </TransferList>
</template>
