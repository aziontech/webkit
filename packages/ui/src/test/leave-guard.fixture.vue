<script setup lang="ts">
  import { ref } from 'vue'

  import { hasUnsavedChanges, useLeaveGuard } from '../composables/use-leave-guard'

  const before = hasUnsavedChanges() ? 'dirty' : 'clean'
  const name = ref('production')
  useLeaveGuard(name)
  name.value = 'staging'
</script>

<template>
  <p>{{ before }}</p>
</template>
