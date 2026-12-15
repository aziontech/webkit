<script setup lang="ts">
  import { ref } from 'vue'

  import DetailSource, { type DetailSourceView } from '../detail-source.vue'
  import { sampleSelectedKey, sampleSourceChanges, sampleSourceName } from '../sample'

  const view = ref<DetailSourceView>('diff')
  const selectedKey = ref(sampleSelectedKey)
</script>

<template>
  <DetailSource
    v-model:view="view"
    v-model:selected-key="selectedKey"
    :files="sampleSourceChanges"
    :name="sampleSourceName"
  />
</template>
