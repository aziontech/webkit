<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import { ref } from 'vue'

  const openKeys = ref(['internet', 'azion', 'azure', 'azure-network'])

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'azure', title: 'Microsoft Azure', icon: 'az-color az-microsoft-azure' },
    { id: 'azure-network', title: 'Production network', type: 'network', group: 'azure' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' },
    { id: 'oracle', title: 'Oracle Cloud', icon: 'az-color az-oracle' },
    { id: 'saas', title: 'Software services', type: 'saas' }
  ]
  const nodes = [
    { id: 'employees', title: 'Employees', type: 'user', group: 'internet' },
    { id: 'apps', title: 'Mobile apps', type: 'device', group: 'internet' },
    { id: 'sensors', title: 'Store sensors', type: 'sensor', count: 1800, group: 'internet' },
    { id: 'partners', title: 'Partners', type: 'partner', group: 'internet' },
    { id: 'bots', title: 'Bots', type: 'bot', group: 'internet' },
    { id: 'firewall', title: 'Firewall', icon: 'az az-firewall', group: 'azion' },
    { id: 'applications', title: 'Applications', icon: 'az az-applications', group: 'azion' },
    {
      id: 'api',
      title: 'Customer API',
      type: 'api',
      icon: 'az-color az-azure-container-apps',
      description: 'Azure Container Apps',
      group: 'azure-network'
    },
    {
      id: 'queue',
      title: 'Order events',
      icon: 'az-color az-azure-service-bus',
      description: 'Azure Service Bus',
      group: 'azure-network'
    },
    {
      id: 'vault',
      title: 'Keys',
      type: 'secret',
      icon: 'az-color az-azure-key-vault',
      group: 'azure'
    },
    {
      id: 'customers',
      title: 'Customer records',
      icon: 'az-color az-azure-database-for-postgresql',
      description: 'Azure Database for PostgreSQL',
      status: 'Sensitive data',
      severity: 'warning',
      group: 'azure-network'
    },
    {
      id: 'web',
      title: 'Web servers',
      type: 'server',
      icon: 'az-color az-amazon-ec2',
      description: 'Amazon EC2',
      count: 42,
      group: 'aws'
    },
    {
      id: 'media',
      title: 'Media',
      icon: 'az-color az-amazon-s3',
      group: 'aws',
      status: 'Public',
      severity: 'danger'
    },
    { id: 'erp', title: 'Finance', type: 'application', group: 'oracle' },
    { id: 'payments', title: 'Payments', icon: 'az-color az-stripe', group: 'saas' },
    { id: 'login', title: 'Sign-in', icon: 'az-color az-okta', group: 'saas' }
  ]
  const edges = [
    { from: 'employees', to: 'firewall' },
    { from: 'apps', to: 'firewall' },
    { from: 'sensors', to: 'firewall' },
    { from: 'partners', to: 'firewall' },
    { from: 'bots', to: 'firewall' },
    { from: 'firewall', to: 'applications' },
    { from: 'applications', to: 'api', label: 'HTTPS' },
    { from: 'applications', to: 'web' },
    { from: 'applications', to: 'payments' },
    { from: 'applications', to: 'erp' },
    { from: 'api', to: 'queue' },
    { from: 'api', to: 'customers' },
    { from: 'api', to: 'vault' },
    { from: 'web', to: 'media' },
    { from: 'bots', to: 'media', severity: 'danger' },
    { from: 'employees', to: 'login' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    v-model:open-keys="openKeys"
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Architecture across clouds"
  />
</template>
