<script setup lang="ts">
  import { ref } from 'vue'

  import FunctionInstanceDrawer from '../parts/function-instance-drawer.vue'
  import { sampleFunctionInstances, sampleFunctions } from '../sample'

  const open = ref(true)
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    :instances="sampleFunctionInstances"
    :functions="sampleFunctions"
    edit-key="instance-1"
    instance-loading
  />
</template>
