<script setup lang="ts">
  import { sampleGeneralGroup } from '../sample'
  import SavePerGroup from './save-per-group.vue'
</script>

<template>
  <SavePerGroup
    :general="{ values: sampleGeneralGroup, defaultDraft: { language: 'es' }, loading: true }"
  />
</template>
