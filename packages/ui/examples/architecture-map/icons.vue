<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'

  const groups = [
    { id: 'people-group', title: 'People and traffic' },
    { id: 'network-group', title: 'Network' },
    { id: 'compute-group', title: 'Compute' },
    { id: 'data-group', title: 'Data' },
    { id: 'operations-group', title: 'Operations' }
  ]
  const nodes = [
    { id: 'internet', type: 'internet', title: 'Internet', group: 'people-group' },
    { id: 'user', type: 'user', title: 'Users', group: 'people-group' },
    { id: 'device', type: 'device', title: 'Devices', group: 'people-group' },
    { id: 'browser', type: 'browser', title: 'Browsers', group: 'people-group' },
    { id: 'sensor', type: 'sensor', title: 'Sensors', group: 'people-group' },
    { id: 'partner', type: 'partner', title: 'Partners', group: 'people-group' },
    { id: 'ai-agent', type: 'ai-agent', title: 'AI agents', group: 'people-group' },
    { id: 'bot', type: 'bot', title: 'Bots', group: 'people-group' },
    { id: 'attacker', type: 'attacker', title: 'Attackers', group: 'people-group' },
    { id: 'azion', type: 'azion', title: 'Azion', group: 'network-group' },
    { id: 'dns', type: 'dns', title: 'DNS', group: 'network-group' },
    { id: 'cache', type: 'cache', title: 'Cache', group: 'network-group' },
    { id: 'firewall', type: 'firewall', title: 'Firewall', group: 'network-group' },
    { id: 'load-balancer', type: 'load-balancer', title: 'Load balancer', group: 'network-group' },
    { id: 'region', type: 'region', title: 'Region', group: 'network-group' },
    { id: 'network', type: 'network', title: 'Network', group: 'network-group' },
    { id: 'data-center', type: 'data-center', title: 'Data center', group: 'network-group' },
    { id: 'cloud', type: 'cloud', title: 'Cloud', group: 'compute-group' },
    { id: 'cluster', type: 'cluster', title: 'Cluster', group: 'compute-group' },
    { id: 'server', type: 'server', title: 'Server', group: 'compute-group' },
    { id: 'container', type: 'container', title: 'Container', group: 'compute-group' },
    { id: 'function', type: 'function', title: 'Function', group: 'compute-group' },
    { id: 'application', type: 'application', title: 'Application', group: 'compute-group' },
    { id: 'api', type: 'api', title: 'API', group: 'compute-group' },
    { id: 'database', type: 'database', title: 'Database', group: 'data-group' },
    { id: 'warehouse', type: 'warehouse', title: 'Warehouse', group: 'data-group' },
    { id: 'storage', type: 'storage', title: 'Storage', group: 'data-group' },
    { id: 'queue', type: 'queue', title: 'Queue', group: 'data-group' },
    { id: 'search', type: 'search', title: 'Search', group: 'data-group' },
    { id: 'ai-model', type: 'ai-model', title: 'AI model', group: 'data-group' },
    { id: 'identity', type: 'identity', title: 'Identity', group: 'operations-group' },
    { id: 'secret', type: 'secret', title: 'Secret', group: 'operations-group' },
    { id: 'repository', type: 'repository', title: 'Repository', group: 'operations-group' },
    { id: 'monitoring', type: 'monitoring', title: 'Monitoring', group: 'operations-group' },
    { id: 'payment', type: 'payment', title: 'Payment', group: 'operations-group' },
    { id: 'email', type: 'email', title: 'Email', group: 'operations-group' },
    { id: 'saas', type: 'saas', title: 'Software service', group: 'operations-group' }
  ]
  const edges = [
    { from: 'people-group', to: 'network-group' },
    { from: 'network-group', to: 'compute-group' },
    { from: 'compute-group', to: 'data-group' },
    { from: 'data-group', to: 'operations-group' }
  ]
</script>

<template>
  <ArchitectureMap
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Node types"
  />
</template>
