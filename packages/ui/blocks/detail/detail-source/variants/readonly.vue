<script setup lang="ts">
  import { ref } from 'vue'

  import DetailSource from '../detail-source.vue'
  import { sampleSelectedKey, sampleSourceChanges, sampleSourceName } from '../sample'

  const selectedKey = ref(sampleSelectedKey)
</script>

<template>
  <DetailSource
    v-model:selected-key="selectedKey"
    :files="sampleSourceChanges"
    :name="sampleSourceName"
    readonly
  />
</template>
