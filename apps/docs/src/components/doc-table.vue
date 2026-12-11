<script setup lang="ts">
  import DataTable from '@aziontech/ui/data-table'
  import type { TableColumn } from '@aziontech/ui/table'
  import { computed } from 'vue'

  import { type HtmlAlign, plainText } from '../lib/html-tables'
  import RawHtml from './raw-html.vue'

  const props = withDefaults(
    defineProps<{ head: string[]; rows: string[][]; align?: HtmlAlign[]; caption?: string }>(),
    { align: () => [], caption: '' }
  )

  const width = computed(() => Math.max(props.head.length, ...props.rows.map((row) => row.length)))

  const columns = computed<TableColumn[]>(() =>
    Array.from({ length: width.value }, (_, position) => ({
      id: `c${position}`,
      accessorKey: `c${position}`,
      header: plainText(props.head[position] ?? ''),
      align: props.align[position] ?? 'start',
      grow: position === width.value - 1 ? 3 : 2,
      resizable: false
    }))
  )

  const data = computed(() =>
    props.rows.map((row, index) => ({
      id: String(index),
      ...Object.fromEntries(row.map((cell, position) => [`c${position}`, cell]))
    }))
  )
</script>

<template>
  <DataTable
    :data="data"
    :columns="columns"
    bordered
    wrap-lines
    stackable
    data-doc-chrome
    class="my-(--spacing-md)"
    :aria-label="caption || undefined"
  >
    <template
      v-for="column in columns"
      :key="column.id"
      #[`cell-${column.id}`]="{ value }"
    >
      <RawHtml
        tag="span"
        class="text-body-sm [&_code]:rounded-(--shape-control) [&_code]:bg-(--bg-hover) [&_code]:px-(--spacing-2xs) [&_code]:text-label-code-sm [&_code]:text-(--text-default) [&_code]:inset-ring [&_code]:inset-ring-(--border-default) [&_code]:box-decoration-clone [&_code]:forced-colors:border"
        :html="String(value ?? '')"
      />
    </template>
  </DataTable>
</template>
