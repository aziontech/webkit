<script setup>
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  const properties = [
    {
      key: 'status',
      label: 'Status',
      options: [{ value: '200' }, { value: '404' }, { value: '504' }]
    },
    { key: 'host', label: 'Host' }
  ]

  const query = ref({
    tokens: [
      { propertyKey: 'status', operator: '=', value: '504' },
      { propertyKey: 'host', operator: '=', value: 'api.example.com' }
    ],
    operation: 'and'
  })
</script>

<template>
  <PropertyFilter
    v-model:query="query"
    :properties="properties"
    :show-operations="false"
    :show-clear="false"
  >
    <template #actions>
      <Tooltip content="Refresh">
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          aria-label="Refresh"
        />
      </Tooltip>
      <Tooltip content="Download CSV">
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          aria-label="Download CSV"
        />
      </Tooltip>
    </template>
  </PropertyFilter>
</template>
