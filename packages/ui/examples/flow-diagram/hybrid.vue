<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'azure', title: 'Microsoft Azure', icon: 'az-color az-microsoft-azure' },
    { id: 'office', title: 'Data center', type: 'data-center' }
  ]
  const nodes = [
    { id: 'customers', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'employees', title: 'Employees', type: 'employee', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    {
      id: 'balancer',
      title: 'Load Balancer',
      icon: 'az az-load-balancer',
      description: 'Cloud and data center',
      group: 'azion'
    },
    {
      id: 'web',
      title: 'Store app',
      type: 'container',
      icon: 'az-color az-azure-container-apps',
      description: 'Azure Container Apps',
      count: 8,
      group: 'azure'
    },
    {
      id: 'catalog',
      title: 'Catalog',
      icon: 'az-color az-azure-database-for-mysql',
      description: 'Azure Database for MySQL',
      group: 'azure'
    },
    { id: 'tunnel', title: 'VPN endpoint', type: 'vpn', group: 'office' },
    {
      id: 'erp',
      title: 'Finance',
      type: 'server',
      description: 'Physical servers',
      count: 4,
      group: 'office'
    }
  ]
  const edges = [
    { from: 'customers', to: 'waf' },
    { from: 'employees', to: 'waf' },
    { from: 'waf', to: 'balancer' },
    { from: 'balancer', to: 'web' },
    { from: 'balancer', to: 'tunnel', label: 'VPN' },
    { from: 'web', to: 'catalog' },
    { from: 'tunnel', to: 'erp' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme cloud and data center"
  />
</template>
