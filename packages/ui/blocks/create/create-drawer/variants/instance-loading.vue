<script setup lang="ts">
  import { ref } from 'vue'

  import FunctionInstanceDrawer from '../parts/function-instance-drawer.vue'

  const open = ref(true)
</script>

<template>
  <FunctionInstanceDrawer
    v-model:open="open"
    edit-key="instance-1"
    instance-loading
  />
</template>
