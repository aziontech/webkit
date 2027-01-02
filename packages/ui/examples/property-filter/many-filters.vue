<script setup>
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { ref } from 'vue'

  const properties = [
    { key: 'status', label: 'Status', options: [{ value: 'Active' }, { value: 'Inactive' }] },
    { key: 'region', label: 'Region', options: [{ value: 'us-east' }, { value: 'us-west' }] },
    { key: 'method', label: 'Method', options: [{ value: 'GET' }, { value: 'POST' }] },
    { key: 'cache', label: 'Cache', options: [{ value: 'HIT' }, { value: 'MISS' }] },
    { key: 'protocol', label: 'Protocol', options: [{ value: 'HTTP/2' }, { value: 'HTTP/3' }] },
    { key: 'host', label: 'Host' },
    { key: 'path', label: 'Path' },
    { key: 'country', label: 'Country' }
  ]

  const query = ref({
    tokens: [
      { propertyKey: 'status', operator: '=', value: 'Active' },
      { propertyKey: 'region', operator: '=', value: 'us-east' },
      { propertyKey: 'method', operator: '=', value: 'GET' },
      { propertyKey: 'cache', operator: '!=', value: 'HIT' },
      { propertyKey: 'protocol', operator: '=', value: 'HTTP/3' },
      { propertyKey: 'host', operator: ':', value: 'example.com' },
      { propertyKey: 'path', operator: '^', value: '/api' },
      { propertyKey: 'country', operator: '=', value: 'United States' }
    ],
    operation: 'and'
  })
</script>

<template>
  <PropertyFilter
    v-model:query="query"
    :properties="properties"
    :total-count="42"
    placeholder="Filter requests"
    class="max-w-(--container-2xl)"
  />
</template>
