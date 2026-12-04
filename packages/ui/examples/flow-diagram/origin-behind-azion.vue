<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    {
      id: 'customers',
      title: 'Customers',
      type: 'user',
      description: 'Web and mobile',
      group: 'internet'
    },
    {
      id: 'bots',
      title: 'Bots',
      type: 'bot',
      description: 'Crawlers and scrapers',
      group: 'internet'
    },
    {
      id: 'dns',
      title: 'Edge DNS',
      icon: 'az az-edge-dns',
      description: 'example.com',
      group: 'azion'
    },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', description: 'Filters requests', group: 'azion' },
    {
      id: 'cache',
      title: 'Cache',
      icon: 'az az-cache',
      description: 'Pages and media',
      group: 'azion'
    },
    {
      id: 'connectors',
      title: 'Connectors',
      icon: 'az az-connectors',
      description: 'Reach the origin',
      group: 'azion'
    },
    {
      id: 'web',
      title: 'Store app',
      type: 'server',
      icon: 'az-color az-amazon-ec2',
      description: 'Amazon EC2',
      count: 6,
      group: 'aws'
    },
    {
      id: 'media',
      title: 'Product images',
      icon: 'az-color az-amazon-s3',
      description: 'Amazon S3',
      group: 'aws'
    }
  ]
  const edges = [
    { from: 'customers', to: 'dns' },
    { from: 'customers', to: 'waf' },
    { from: 'bots', to: 'waf' },
    { from: 'waf', to: 'cache' },
    { from: 'cache', to: 'connectors' },
    { from: 'connectors', to: 'web', label: 'HTTPS' },
    { from: 'connectors', to: 'media' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store behind Azion"
  />
</template>
