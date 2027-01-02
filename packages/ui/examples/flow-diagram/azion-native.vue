<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' }
  ]
  const nodes = [
    { id: 'customers', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'apps', title: 'Mobile apps', type: 'device', group: 'internet' },
    {
      id: 'agents',
      title: 'AI agents',
      type: 'ai-agent',
      description: 'API and MCP',
      group: 'internet'
    },
    {
      id: 'firewall',
      title: 'Firewall',
      icon: 'az az-firewall',
      description: 'Rules and rate limits',
      group: 'azion'
    },
    {
      id: 'applications',
      title: 'Applications',
      icon: 'az az-applications',
      description: 'app.example.com',
      group: 'azion'
    },
    {
      id: 'functions',
      title: 'Functions',
      icon: 'az az-functions',
      description: 'Store API',
      group: 'azion'
    },
    {
      id: 'sessions',
      title: 'Sessions',
      icon: 'az az-kv-store',
      description: 'KV Store',
      group: 'azion'
    },
    {
      id: 'orders',
      title: 'Orders',
      icon: 'az az-sql-database',
      description: 'SQL Database',
      group: 'azion'
    },
    {
      id: 'assets',
      title: 'Site assets',
      icon: 'az az-object-storage',
      description: 'Object Storage',
      group: 'azion'
    },
    {
      id: 'assistant',
      title: 'Shopping assistant',
      icon: 'az az-ai-inference',
      description: 'AI Inference',
      group: 'azion'
    }
  ]
  const edges = [
    { from: 'customers', to: 'firewall' },
    { from: 'apps', to: 'firewall' },
    { from: 'agents', to: 'firewall' },
    { from: 'firewall', to: 'applications' },
    { from: 'applications', to: 'functions' },
    { from: 'applications', to: 'assets' },
    { from: 'functions', to: 'sessions' },
    { from: 'functions', to: 'orders' },
    { from: 'functions', to: 'assistant' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store running on Azion"
  />
</template>
