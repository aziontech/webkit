<script setup lang="ts">
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import Select from '@aziontech/ui/select'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  interface Ticket {
    id: string
    subject: string
    status: string
    assignee: string
  }

  const tickets: Ticket[] = [
    { id: '1042', subject: 'Cannot purge the cache', status: 'Open', assignee: 'Jane Doe' },
    { id: '1041', subject: 'Invoice address change', status: 'Pending', assignee: 'Sam Lee' },
    { id: '1040', subject: 'Certificate renewal failed', status: 'Open', assignee: 'Jane Doe' },
    { id: '1039', subject: 'Firewall rule question', status: 'Solved', assignee: 'Priya Patel' }
  ]

  const views = [
    { key: 'mine', label: 'My open tickets' },
    { key: 'all', label: 'All tickets' }
  ]

  const viewKey = ref('mine')

  const items = computed<Ticket[]>(() =>
    viewKey.value === 'mine'
      ? tickets.filter((ticket) => ticket.assignee === 'Jane Doe' && ticket.status === 'Open')
      : tickets
  )

  const columns: TableColumn[] = [
    { accessorKey: 'subject', header: 'Subject', principal: true, hideable: false },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'assignee', header: 'Assignee' }
  ]

  const { propertyFilterProps, preferencesProps, tableProps } = useCollection({
    items,
    columns,
    propertyFiltering: {
      properties: [
        {
          key: 'status',
          label: 'Status',
          options: [{ value: 'Open' }, { value: 'Pending' }, { value: 'Solved' }]
        },
        { key: 'assignee', label: 'Assignee' }
      ]
    },
    pagination: { pageSize: 25, pageSizeOptions: [25, 50, 100] }
  })

  const onViewChange = (key: string | undefined) => {
    if (key !== undefined) viewKey.value = key
  }
</script>

<template>
  <div class="flex flex-col gap-(--layout-group-gap)">
    <CollectionControls
      :property-filter-props="propertyFilterProps"
      :preferences-props="preferencesProps"
      label="Filter tickets"
      :show-download="false"
    >
      <template #leading>
        <div class="w-full sm:w-(--container-3xs) sm:shrink-0">
          <Select
            :model-value="viewKey"
            size="medium"
            @update:model-value="onViewChange"
          >
            <Select.Trigger
              aria-label="View"
              class="w-full"
            />
            <Select.Content>
              <Select.Item
                v-for="view in views"
                :key="view.key"
                :value="view.key"
              >
                {{ view.label }}
              </Select.Item>
            </Select.Content>
          </Select>
        </div>
      </template>
    </CollectionControls>
    <DataTable v-bind="tableProps" />
  </div>
</template>
