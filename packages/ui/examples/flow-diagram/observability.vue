<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'tools', title: 'Monitoring tools', type: 'monitoring' }
  ]
  const nodes = [
    { id: 'customers', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'bots', title: 'Bots', type: 'bot', group: 'internet' },
    {
      id: 'applications',
      title: 'Applications',
      icon: 'az az-applications',
      description: 'www.example.com',
      group: 'azion'
    },
    {
      id: 'stream',
      title: 'Data Stream',
      icon: 'az az-data-stream',
      description: 'Every request',
      group: 'azion'
    },
    {
      id: 'metrics',
      title: 'Real-Time Metrics',
      icon: 'az az-real-time-metrics',
      description: 'GraphQL API',
      group: 'azion'
    },
    {
      id: 'siem',
      title: 'Security events',
      type: 'siem',
      icon: 'az-color az-splunk',
      description: 'Splunk',
      group: 'tools'
    },
    {
      id: 'apm',
      title: 'Traces',
      type: 'monitoring',
      icon: 'az-color az-datadog',
      description: 'Datadog',
      group: 'tools'
    },
    {
      id: 'logs',
      title: 'Logs',
      type: 'logs',
      icon: 'az-color az-elastic',
      description: 'Elastic',
      group: 'tools'
    },
    {
      id: 'prometheus',
      title: 'Metrics',
      type: 'monitoring',
      icon: 'az-color az-prometheus',
      description: 'Prometheus',
      group: 'tools'
    },
    {
      id: 'dashboards',
      title: 'Dashboards',
      type: 'monitoring',
      icon: 'az-color az-grafana',
      description: 'Grafana',
      group: 'tools'
    },
    {
      id: 'on-call',
      title: 'On call',
      type: 'alerting',
      icon: 'az-color az-pagerduty',
      description: 'PagerDuty',
      group: 'tools'
    }
  ]
  const edges = [
    { from: 'customers', to: 'applications' },
    { from: 'bots', to: 'applications' },
    { from: 'applications', to: 'stream' },
    { from: 'applications', to: 'metrics' },
    { from: 'stream', to: 'siem' },
    { from: 'stream', to: 'apm' },
    { from: 'stream', to: 'logs' },
    { from: 'metrics', to: 'prometheus' },
    { from: 'prometheus', to: 'dashboards' },
    { from: 'apm', to: 'on-call', label: 'Alerts' },
    { from: 'siem', to: 'on-call' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme monitoring with Azion data"
  />
</template>
