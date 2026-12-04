<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'people', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' },
    { id: 'aws-data', title: 'Private network', type: 'network', group: 'aws' },
    { id: 'gcp', title: 'Google Cloud', icon: 'az-color az-google-cloud' },
    { id: 'office', title: 'Data center', type: 'data-center', dashed: true }
  ]

  const nodes = [
    {
      id: 'users',
      title: 'Customers',
      type: 'user',
      description: 'Web and mobile',
      group: 'people'
    },
    { id: 'devices', title: 'Payment terminals', type: 'device', count: 320, group: 'people' },
    {
      id: 'agents',
      title: 'AI agents',
      type: 'ai-agent',
      description: 'API and MCP',
      group: 'people'
    },
    {
      id: 'attackers',
      title: 'Attackers',
      type: 'attacker',
      description: 'Bots and exploits',
      severity: 'danger',
      group: 'people'
    },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', description: 'Filters requests', group: 'azion' },
    {
      id: 'functions',
      title: 'Functions',
      icon: 'az az-functions',
      description: 'Run your code',
      group: 'azion'
    },
    {
      id: 'connectors',
      title: 'Connectors',
      icon: 'az az-connectors',
      description: 'Reach your origins',
      group: 'azion'
    },
    {
      id: 'orders',
      title: 'Orders',
      icon: 'az-color az-amazon-eks',
      description: 'Amazon EKS',
      count: 24,
      group: 'aws'
    },
    {
      id: 'orders-db',
      title: 'Orders data',
      icon: 'az-color az-amazon-rds',
      description: 'Amazon RDS for PostgreSQL',
      group: 'aws-data'
    },
    {
      id: 'sessions',
      title: 'Sessions',
      icon: 'az-color az-amazon-elasticache',
      description: 'Amazon ElastiCache',
      group: 'aws-data'
    },
    {
      id: 'receipts',
      title: 'Receipts',
      type: 'storage',
      icon: 'az-color az-amazon-s3',
      description: 'Amazon S3',
      group: 'aws-data'
    },
    {
      id: 'search',
      title: 'Recommendations',
      type: 'container',
      icon: 'az-color az-google-cloud-run',
      description: 'Cloud Run',
      group: 'gcp'
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: 'az-color az-google-bigquery',
      description: 'BigQuery',
      group: 'gcp'
    },
    {
      id: 'legacy',
      title: 'Inventory',
      type: 'server',
      description: 'Open to the internet',
      status: 'Critical',
      severity: 'danger',
      group: 'office'
    },
    {
      id: 'legacy-db',
      title: 'Stock records',
      icon: 'az-color az-mongodb',
      description: 'MongoDB',
      group: 'office'
    }
  ]

  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'devices', to: 'waf' },
    { from: 'agents', to: 'waf' },
    { from: 'attackers', to: 'waf' },
    { from: 'waf', to: 'functions' },
    { from: 'functions', to: 'connectors' },
    { from: 'connectors', to: 'orders' },
    { from: 'connectors', to: 'search' },
    { from: 'orders', to: 'orders-db' },
    { from: 'orders', to: 'sessions' },
    { from: 'orders', to: 'receipts' },
    { from: 'search', to: 'analytics' },
    { from: 'attackers', to: 'legacy', severity: 'danger' },
    { from: 'legacy', to: 'legacy-db', severity: 'danger' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme store architecture"
  />
</template>
