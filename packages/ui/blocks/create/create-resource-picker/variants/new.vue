<script setup lang="ts">
  import { ref } from 'vue'

  import CreateResourcePicker, { type ResourcePickerMode } from '../create-resource-picker.vue'
  import { sampleProjects } from '../sample'

  const mode = ref<ResourcePickerMode>('new')
</script>

<template>
  <CreateResourcePicker
    v-model:mode="mode"
    :projects="sampleProjects"
  />
</template>
