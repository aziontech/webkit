<script setup lang="ts">
  import DataTable from '@aziontech/ui/data-table'
  import type { TableColumn } from '@aziontech/ui/table'
  import { computed } from 'vue'

  import type { Row } from '../lib/types'
  import RawHtml from './raw-html.vue'
  import TypeValue from './type-value.vue'

  type Column = { key: string; label: string; code?: boolean; html?: boolean }

  const props = defineProps<{
    columns: Column[]
    rows: Row[]
    caption: string
  }>()

  const nameColumn = computed(() => props.columns[0])
  const defaultColumn = computed(() => props.columns.find((column) => column.key === 'default'))
  const detailColumns = computed(() =>
    props.columns.slice(1).filter((column) => !column.html && column.key !== 'default')
  )
  const textColumn = computed(() => props.columns.find((column) => column.html))

  const tableColumns = computed<TableColumn[]>(() => [
    {
      id: 'name',
      accessorKey: 'name',
      header: nameColumn.value.label,
      principal: true,
      grow: 2,
      resizable: false
    },
    ...detailColumns.value.map((column): TableColumn => ({
      id: column.key,
      accessorKey: column.key,
      header: column.label,
      grow: 2,
      resizable: false,
      stackedLabel: 'hidden'
    })),
    ...(textColumn.value
      ? ([
          {
            id: 'description',
            accessorKey: 'description',
            header: textColumn.value.label,
            grow: 3,
            resizable: false,
            stackedLabel: 'hidden'
          }
        ] satisfies TableColumn[])
      : [])
  ])

  const valueOf = (value?: string) => (value === '—' ? '' : (value ?? ''))

  const data = computed(() =>
    props.rows.map((row) => ({
      ...Object.fromEntries(Object.entries(row).map(([key, value]) => [key, valueOf(value)])),
      id: row[nameColumn.value.key] || '—',
      name: row[nameColumn.value.key] || '—',
      default: defaultColumn.value ? (row[defaultColumn.value.key] ?? '') : '',
      description: textColumn.value ? valueOf(row[textColumn.value.key]) : ''
    }))
  )
</script>

<template>
  <DataTable
    :data="data"
    :columns="tableColumns"
    bordered
    wrap-lines
    stackable
    :aria-label="caption"
  >
    <template #cell-name="{ row }">
      <span
        class="flex min-w-0 flex-col gap-(--spacing-2xs) @max-lg/table:grow @max-lg/table:flex-row @max-lg/table:flex-wrap @max-lg/table:items-baseline @max-lg/table:justify-between @max-lg/table:gap-x-(--spacing-md)"
      >
        <code
          dir="ltr"
          class="text-label-code-sm [overflow-wrap:anywhere] text-(--text-default) @max-lg/table:text-label-code-md"
          >{{ row.name }}</code
        >
        <span
          v-if="defaultColumn && row.default"
          :data-none="row.default === '—' || null"
          class="flex min-w-0 flex-wrap items-baseline gap-x-(--spacing-xs) @max-lg/table:data-none:hidden"
        >
          <span class="text-body-xs text-(--text-muted)">{{ defaultColumn.label }}</span>
          <code
            dir="ltr"
            class="min-w-0 text-label-code-sm [overflow-wrap:anywhere] text-(--text-muted) @max-lg/table:text-(--text-default)"
            >{{ row.default }}</code
          >
        </span>
      </span>
    </template>
    <template
      v-for="column in detailColumns"
      :key="column.key"
      #[`cell-${column.key}`]="{ value }"
    >
      <TypeValue :type="String(value || '—')" />
    </template>
    <template #cell-description="{ row }">
      <RawHtml
        tag="span"
        class="text-body-sm text-(--text-default) @max-lg/table:text-(--text-muted) [&_code]:rounded-(--shape-control) [&_code]:bg-(--bg-hover) [&_code]:px-(--spacing-2xs) [&_code]:text-label-code-sm [&_code]:text-(--text-default) [&_code]:inset-ring [&_code]:inset-ring-(--border-default) [&_code]:box-decoration-clone [&_code]:forced-colors:border @max-lg/table:[&_code]:bg-transparent @max-lg/table:[&_code]:px-0 @max-lg/table:[&_code]:inset-ring-0 @max-lg/table:[&_code]:forced-colors:border-0"
        :html="String(row.description || '—')"
      />
    </template>
  </DataTable>
</template>
