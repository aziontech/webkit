<script setup>
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import ResourceActions from '@aziontech/ui/resource-actions'

  const items = [
    { value: 'copy-id', label: 'Copy ID', icon: 'az az-copy' },
    { value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }
  ]
</script>

<template>
  <PageHeader
    title="blocked-countries"
    description="Countries the firewall refuses."
  >
    <template #actions>
      <Button
        label="Add countries"
        icon="az az-plus"
        variant="outline"
        size="medium"
      />
      <ResourceActions
        label="Network list actions"
        size="medium"
        :items="items"
        events-href="/real-time-events?network_list=blocked-countries&period=15m"
      />
    </template>
  </PageHeader>
</template>
