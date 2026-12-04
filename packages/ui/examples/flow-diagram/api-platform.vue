<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who calls the API', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' },
    { id: 'us-east', title: 'US East', type: 'region', group: 'aws' },
    { id: 'services', title: 'Private network', type: 'network', group: 'us-east' }
  ]
  const nodes = [
    { id: 'apps', title: 'Mobile apps', type: 'device', group: 'internet' },
    { id: 'partners', title: 'Partners', type: 'partner', count: 40, group: 'internet' },
    {
      id: 'agents',
      title: 'AI agents',
      type: 'ai-agent',
      description: 'MCP server',
      group: 'internet'
    },
    {
      id: 'clients',
      title: 'API clients',
      type: 'api-client',
      description: 'api.example.com',
      group: 'internet'
    },
    {
      id: 'waf',
      title: 'WAF',
      icon: 'az az-waf',
      description: 'API protection and quotas',
      group: 'azion'
    },
    {
      id: 'gateway',
      title: 'API gateway',
      type: 'api-gateway',
      icon: 'az-color az-amazon-api-gateway',
      description: 'Amazon API Gateway',
      group: 'us-east'
    },
    {
      id: 'microservices',
      title: 'Services',
      icon: 'az-color az-kubernetes',
      description: 'Kubernetes',
      count: 18,
      group: 'services'
    },
    {
      id: 'events',
      title: 'Events',
      icon: 'az-color az-apache-kafka',
      description: 'Apache Kafka',
      group: 'services'
    },
    {
      id: 'accounts',
      title: 'Accounts',
      icon: 'az-color az-postgresql',
      description: 'PostgreSQL',
      count: 3,
      group: 'services'
    },
    {
      id: 'tokens',
      title: 'Rate limits',
      icon: 'az-color az-redis',
      description: 'Redis',
      group: 'services'
    }
  ]
  const edges = [
    { from: 'apps', to: 'waf' },
    { from: 'partners', to: 'waf' },
    { from: 'agents', to: 'waf' },
    { from: 'clients', to: 'waf' },
    { from: 'waf', to: 'gateway', label: 'mTLS' },
    { from: 'gateway', to: 'microservices' },
    { from: 'microservices', to: 'events' },
    { from: 'microservices', to: 'accounts' },
    { from: 'microservices', to: 'tokens' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme API platform"
  />
</template>
