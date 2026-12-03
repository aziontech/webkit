<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'
  import { ref } from 'vue'

  const error = ref("Azion couldn't read your cloud accounts.")
  const nodes = [
    { id: 'users', title: 'Customers', type: 'user' },
    { id: 'app', title: 'Store', type: 'application' }
  ]
  const edges = [{ from: 'users', to: 'app' }]
</script>

<template>
  <ArchitectureMap
    :nodes="nodes"
    :edges="edges"
    :error="error"
    @retry="error = ''"
  />
</template>
