<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import { ref } from 'vue'

  const nodes = [
    { id: 'domain', eyebrow: 'Workload', title: 'acme-store.example.com', icon: 'az az-globe' },
    { id: 'app', eyebrow: 'Application', title: 'acme-store', icon: 'az az-applications' },
    {
      id: 'origin',
      eyebrow: 'Connector',
      title: 'origin.example.com',
      icon: 'az az-server',
      terminal: true
    }
  ]
  const edges = [
    { from: 'domain', to: 'app' },
    { from: 'app', to: 'origin' }
  ]
  const failed = ref(true)
</script>

<template>
  <FlowDiagram
    :nodes="failed ? [] : nodes"
    :edges="edges"
    :error="
      failed ? 'The topology service did not answer. Check your connection and try again.' : ''
    "
    aria-label="Request path of acme-store"
    @retry="failed = false"
  />
</template>
