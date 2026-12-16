<script setup lang="ts">
  import DataTable from '@aziontech/ui/data-table'
  import type { TableColumn } from '@aziontech/ui/table'
  import { computed } from 'vue'

  import type { Row } from '../lib/types'
  import RawHtml from './raw-html.vue'

  type Column = { key: string; label: string; code?: boolean; html?: boolean }

  const props = defineProps<{
    columns: Column[]
    rows: Row[]
    caption: string
    textLang?: string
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
      resizable: false
    })),
    ...(textColumn.value
      ? ([
          {
            id: 'description',
            accessorKey: 'description',
            header: textColumn.value.label,
            grow: 3,
            resizable: false
          }
        ] satisfies TableColumn[])
      : [])
  ])

  const value = (row: Row, key: string) => row[key] || '—'

  const data = computed(() =>
    props.rows.map((row) => ({
      ...row,
      id: value(row, nameColumn.value.key),
      name: value(row, nameColumn.value.key),
      default: defaultColumn.value ? (row[defaultColumn.value.key] ?? '') : '',
      description: textColumn.value ? value(row, textColumn.value.key) : ''
    }))
  )

  const members = (text: string) =>
    text
      .split(' | ')
      .map((member, position, all) => (position < all.length - 1 ? `${member} |` : member))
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
      <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
        <code
          dir="ltr"
          class="text-label-code-sm [overflow-wrap:anywhere] text-(--text-default)"
          >{{ row.name }}</code
        >
        <span
          v-if="defaultColumn && row.default"
          class="flex min-w-0 flex-wrap items-baseline gap-x-(--spacing-xs)"
        >
          <span class="text-body-xs text-(--text-muted)">{{ defaultColumn.label }}</span>
          <code
            dir="ltr"
            class="min-w-0 text-label-code-sm [overflow-wrap:anywhere] text-(--text-muted)"
            >{{ row.default }}</code
          >
        </span>
      </span>
    </template>
    <template
      v-for="column in detailColumns"
      :key="column.key"
      #[`cell-${column.key}`]="{ value: cell }"
    >
      <span
        dir="ltr"
        class="min-w-0 text-body-code-sm text-(--text-default)"
        ><template
          v-for="(member, position) in members(String(cell || '—'))"
          :key="position"
          >{{ position ? ' ' : ''
          }}<span
            :data-atom="member.split(' ').length <= 2 || null"
            class="[overflow-wrap:anywhere] data-atom:whitespace-nowrap"
            >{{ member }}</span
          ></template
        ></span
      >
    </template>
    <template #cell-description="{ row }">
      <RawHtml
        v-if="textColumn"
        :lang="textLang"
        tag="span"
        class="text-body-sm text-(--text-default) [&_code]:rounded-(--shape-control) [&_code]:bg-(--bg-hover) [&_code]:px-(--spacing-2xs) [&_code]:text-label-code-sm [&_code]:text-(--text-default) [&_code]:inset-ring [&_code]:inset-ring-(--border-default) [&_code]:box-decoration-clone [&_code]:forced-colors:border"
        :html="String(row.description)"
      />
    </template>
  </DataTable>
</template>
