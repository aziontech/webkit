<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import SelectionBar from '@aziontech/ui/selection-bar'
  import { ref } from 'vue'

  const rows = [
    { id: 'logo-svg', name: 'logo.svg', size: '12 KB', modified: 'Jan 4, 2026' },
    { id: 'hero-webp', name: 'hero.webp', size: '284 KB', modified: 'Jan 4, 2026' },
    { id: 'pricing-pdf', name: 'pricing.pdf', size: '1.2 MB', modified: 'Jan 3, 2026' },
    { id: 'robots-txt', name: 'robots.txt', size: '1 KB', modified: 'Jan 2, 2026' },
    { id: 'favicon-ico', name: 'favicon.ico', size: '4 KB', modified: 'Dec 28, 2025' },
    { id: 'manifest-json', name: 'manifest.json', size: '2 KB', modified: 'Dec 28, 2025' }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Name', grow: 2 },
    { accessorKey: 'size', header: 'Size', align: 'end', minWidth: 96 },
    { accessorKey: 'modified', header: 'Last Modified', minWidth: 120 }
  ]

  const selectedKeys = ref(['logo-svg', 'hero-webp', 'pricing-pdf'])
</script>

<template>
  <div class="flex min-h-96 flex-col">
    <Card :padded="false">
      <DataTable
        v-model:selected-keys="selectedKeys"
        :data="rows"
        :columns="columns"
        row-key="id"
        selectable
        :bordered="false"
      />
    </Card>
    <SelectionBar
      v-if="selectedKeys.length"
      :count="selectedKeys.length"
      @clear="selectedKeys = []"
    >
      <template #actions>
        <Button
          label="Move"
          icon="az az-arrow-right-left"
          variant="outline"
          size="small"
        />
        <Button
          label="Delete"
          icon="az az-trash"
          variant="outline"
          size="small"
        />
      </template>
    </SelectionBar>
  </div>
</template>
