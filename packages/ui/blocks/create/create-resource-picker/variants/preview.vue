<script setup lang="ts">
  import { ref } from 'vue'

  import CreateResourcePicker from '../create-resource-picker.vue'
  import { sampleProjects, sampleSelected } from '../sample'

  const selected = ref(sampleSelected)
</script>

<template>
  <CreateResourcePicker
    v-model="selected"
    :projects="sampleProjects"
  />
</template>
