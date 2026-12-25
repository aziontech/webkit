<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'field', title: 'Devices in the field', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'aws', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]
  const nodes = [
    { id: 'sensors', title: 'Shelf sensors', type: 'sensor', count: 2400, group: 'field' },
    { id: 'vehicles', title: 'Delivery vans', type: 'vehicle', count: 120, group: 'field' },
    { id: 'terminals', title: 'Payment terminals', type: 'store', count: 310, group: 'field' },
    { id: 'machines', title: 'Warehouse robots', type: 'machine', count: 36, group: 'field' },
    {
      id: 'functions',
      title: 'Functions',
      icon: 'az az-functions',
      description: 'Check and batch readings',
      group: 'azion'
    },
    {
      id: 'stream',
      title: 'Telemetry',
      type: 'stream',
      icon: 'az-color az-amazon-kinesis',
      description: 'Amazon Kinesis',
      group: 'aws'
    },
    {
      id: 'lake',
      title: 'Raw events',
      type: 'data-lake',
      icon: 'az-color az-amazon-s3',
      description: 'Amazon S3',
      group: 'aws'
    },
    {
      id: 'warehouse',
      title: 'Warehouse',
      type: 'warehouse',
      icon: 'az-color az-snowflake',
      description: 'Snowflake',
      group: 'aws'
    },
    {
      id: 'analytics',
      title: 'Store reports',
      type: 'analytics',
      icon: 'az-color az-looker',
      description: 'Looker',
      group: 'aws'
    }
  ]
  const edges = [
    { from: 'sensors', to: 'functions', label: 'MQTT' },
    { from: 'vehicles', to: 'functions' },
    { from: 'terminals', to: 'functions' },
    { from: 'machines', to: 'functions' },
    { from: 'functions', to: 'stream' },
    { from: 'stream', to: 'lake' },
    { from: 'stream', to: 'warehouse' },
    { from: 'warehouse', to: 'analytics' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme device and store data"
  />
</template>
