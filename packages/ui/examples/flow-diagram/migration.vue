<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'current', title: 'Current CDN', type: 'provider', dashed: true },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'gcp', title: 'Google Cloud', icon: 'az-color az-google-cloud' }
  ]
  const nodes = [
    { id: 'customers', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'bots', title: 'Bots', type: 'bot', group: 'internet' },
    {
      id: 'old-edge',
      title: 'Other provider',
      type: 'provider',
      description: 'Being retired',
      group: 'current'
    },
    { id: 'old-waf', title: 'WAF', type: 'waf', group: 'current' },
    { id: 'old-cache', title: 'Cache', type: 'cache', group: 'current' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'cache', title: 'Cache', icon: 'az az-cache', group: 'azion' },
    { id: 'connectors', title: 'Connectors', icon: 'az az-connectors', group: 'azion' },
    {
      id: 'web',
      title: 'Store app',
      icon: 'az-color az-google-kubernetes-engine',
      description: 'Google Kubernetes Engine',
      group: 'gcp'
    }
  ]
  const edges = [
    { from: 'customers', to: 'old-edge', label: '20% of traffic' },
    { from: 'customers', to: 'waf', label: '80% of traffic' },
    { from: 'bots', to: 'waf' },
    { from: 'old-edge', to: 'old-waf' },
    { from: 'old-waf', to: 'old-cache' },
    { from: 'old-cache', to: 'web' },
    { from: 'waf', to: 'cache' },
    { from: 'cache', to: 'connectors' },
    { from: 'connectors', to: 'web' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme moving its traffic to Azion"
  />
</template>
