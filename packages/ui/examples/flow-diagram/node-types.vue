<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'people-devices-group', title: 'People and devices' },
    { id: 'edge-network-group', title: 'Edge and network' },
    { id: 'places-group', title: 'Places' },
    { id: 'compute-group', title: 'Compute' },
    { id: 'data-group', title: 'Data' },
    { id: 'security-group', title: 'Security' },
    { id: 'operations-group', title: 'Operations' },
    { id: 'business-group', title: 'Business' }
  ]
  const nodes = [
    { id: 'internet', type: 'internet', title: 'Internet', group: 'people-devices-group' },
    { id: 'user', type: 'user', title: 'Users', group: 'people-devices-group' },
    { id: 'employee', type: 'employee', title: 'Employees', group: 'people-devices-group' },
    { id: 'device', type: 'device', title: 'Devices', group: 'people-devices-group' },
    { id: 'browser', type: 'browser', title: 'Browsers', group: 'people-devices-group' },
    { id: 'sensor', type: 'sensor', title: 'Sensors', group: 'people-devices-group' },
    { id: 'vehicle', type: 'vehicle', title: 'Vehicles', group: 'people-devices-group' },
    { id: 'machine', type: 'machine', title: 'Machines', group: 'people-devices-group' },
    { id: 'store', type: 'store', title: 'Stores', group: 'people-devices-group' },
    { id: 'partner', type: 'partner', title: 'Partners', group: 'people-devices-group' },
    { id: 'api-client', type: 'api-client', title: 'API clients', group: 'people-devices-group' },
    { id: 'ai-agent', type: 'ai-agent', title: 'AI agents', group: 'people-devices-group' },
    { id: 'bot', type: 'bot', title: 'Bots', group: 'people-devices-group' },
    { id: 'attacker', type: 'attacker', title: 'Attackers', group: 'people-devices-group' },
    { id: 'tv', type: 'tv', title: 'TVs', group: 'people-devices-group' },
    { id: 'azion', type: 'azion', title: 'Azion', group: 'edge-network-group' },
    { id: 'provider', type: 'provider', title: 'Other provider', group: 'edge-network-group' },
    { id: 'dns', type: 'dns', title: 'DNS', group: 'edge-network-group' },
    { id: 'firewall', type: 'firewall', title: 'Firewall', group: 'edge-network-group' },
    { id: 'waf', type: 'waf', title: 'WAF', group: 'edge-network-group' },
    {
      id: 'load-balancer',
      type: 'load-balancer',
      title: 'Load balancer',
      group: 'edge-network-group'
    },
    { id: 'api-gateway', type: 'api-gateway', title: 'API gateway', group: 'edge-network-group' },
    { id: 'router', type: 'router', title: 'Router', group: 'edge-network-group' },
    { id: 'vpn', type: 'vpn', title: 'VPN', group: 'edge-network-group' },
    {
      id: 'mobile-network',
      type: 'mobile-network',
      title: 'Mobile network',
      group: 'edge-network-group'
    },
    { id: 'cloud', type: 'cloud', title: 'Cloud', group: 'places-group' },
    { id: 'region', type: 'region', title: 'Region', group: 'places-group' },
    { id: 'data-center', type: 'data-center', title: 'Data center', group: 'places-group' },
    { id: 'network', type: 'network', title: 'Network', group: 'places-group' },
    { id: 'cluster', type: 'cluster', title: 'Cluster', group: 'places-group' },
    { id: 'server', type: 'server', title: 'Server', group: 'compute-group' },
    { id: 'container', type: 'container', title: 'Container', group: 'compute-group' },
    { id: 'microservices', type: 'microservices', title: 'Microservices', group: 'compute-group' },
    { id: 'function', type: 'function', title: 'Function', group: 'compute-group' },
    { id: 'worker', type: 'worker', title: 'Worker', group: 'compute-group' },
    {
      id: 'managed-service',
      type: 'managed-service',
      title: 'Managed service',
      group: 'compute-group'
    },
    { id: 'application', type: 'application', title: 'Application', group: 'compute-group' },
    { id: 'api', type: 'api', title: 'API', group: 'compute-group' },
    { id: 'database', type: 'database', title: 'Database', group: 'data-group' },
    { id: 'cache', type: 'cache', title: 'Cache', group: 'data-group' },
    { id: 'warehouse', type: 'warehouse', title: 'Warehouse', group: 'data-group' },
    { id: 'data-lake', type: 'data-lake', title: 'Data lake', group: 'data-group' },
    { id: 'storage', type: 'storage', title: 'Storage', group: 'data-group' },
    { id: 'disk', type: 'disk', title: 'Disk', group: 'data-group' },
    { id: 'backup', type: 'backup', title: 'Backup', group: 'data-group' },
    { id: 'queue', type: 'queue', title: 'Queue', group: 'data-group' },
    { id: 'stream', type: 'stream', title: 'Stream', group: 'data-group' },
    { id: 'search', type: 'search', title: 'Search', group: 'data-group' },
    {
      id: 'vector-database',
      type: 'vector-database',
      title: 'Vector database',
      group: 'data-group'
    },
    { id: 'ai-model', type: 'ai-model', title: 'AI model', group: 'data-group' },
    { id: 'identity', type: 'identity', title: 'Identity', group: 'security-group' },
    {
      id: 'identity-provider',
      type: 'identity-provider',
      title: 'Identity provider',
      group: 'security-group'
    },
    { id: 'secret', type: 'secret', title: 'Secret', group: 'security-group' },
    { id: 'siem', type: 'siem', title: 'SIEM', group: 'security-group' },
    { id: 'vulnerability', type: 'vulnerability', title: 'Vulnerability', group: 'security-group' },
    { id: 'monitoring', type: 'monitoring', title: 'Monitoring', group: 'operations-group' },
    { id: 'logs', type: 'logs', title: 'Logs', group: 'operations-group' },
    { id: 'alerting', type: 'alerting', title: 'Alerting', group: 'operations-group' },
    { id: 'pipeline', type: 'pipeline', title: 'Pipeline', group: 'operations-group' },
    { id: 'repository', type: 'repository', title: 'Repository', group: 'operations-group' },
    { id: 'registry', type: 'registry', title: 'Registry', group: 'operations-group' },
    { id: 'payment', type: 'payment', title: 'Payment', group: 'business-group' },
    { id: 'email', type: 'email', title: 'Email', group: 'business-group' },
    { id: 'crm', type: 'crm', title: 'CRM', group: 'business-group' },
    { id: 'commerce', type: 'commerce', title: 'Commerce', group: 'business-group' },
    { id: 'analytics', type: 'analytics', title: 'Analytics', group: 'business-group' },
    { id: 'cms', type: 'cms', title: 'CMS', group: 'business-group' },
    { id: 'saas', type: 'saas', title: 'Software service', group: 'business-group' },
    { id: 'media', type: 'media', title: 'Video', group: 'business-group' },
    { id: 'game', type: 'game', title: 'Games', group: 'business-group' },
    { id: 'music', type: 'music', title: 'Music', group: 'business-group' }
  ]
  const edges = [
    { from: 'people-devices-group', to: 'edge-network-group' },
    { from: 'people-devices-group', to: 'places-group' },
    { from: 'edge-network-group', to: 'compute-group' },
    { from: 'places-group', to: 'data-group' },
    { from: 'compute-group', to: 'security-group' },
    { from: 'data-group', to: 'operations-group' },
    { from: 'data-group', to: 'business-group' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Node types"
  />
</template>
