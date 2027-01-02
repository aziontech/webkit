<script setup>
  import DataTable from '@aziontech/ui/data-table'

  const rows = [
    {
      id: 'cache-ttl',
      name: 'cache_ttl',
      type: 'number',
      description: 'How long the edge keeps a response before it asks the origin again.',
      scope: 'Applications'
    },
    {
      id: 'rate-limit',
      name: 'rate_limit',
      type: 'number',
      description: 'Requests one client may send each second before the firewall answers 429.',
      scope: 'Firewall'
    },
    { id: 'origin-host', name: 'origin_host', type: 'string', description: '', scope: 'Connectors' }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Setting', principal: true },
    { accessorKey: 'type', header: 'Type', stackedLabel: 'hidden' },
    { accessorKey: 'description', header: 'Description', stackedLabel: 'hidden', grow: 3 },
    { accessorKey: 'scope', header: 'Where it applies', stackedLabel: 'above' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-xs)">
    <DataTable
      :data="rows"
      :columns="columns"
      row-key="id"
      stackable
      wrap-lines
      aria-label="Settings"
    />
  </div>
</template>
