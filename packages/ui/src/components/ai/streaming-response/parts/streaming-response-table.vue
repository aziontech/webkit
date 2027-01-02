<script setup lang="ts">
  import { computed, defineAsyncComponent } from 'vue'

  import type { TableColumn } from '../../../data/table/injection-key'
  import MarkdownInline from '../../lib/markdown-inline-cited'
  import type { MarkdownInline as MarkdownInlineNode } from '../../lib/parse-inline'
  import type { SourcesItem } from '../../sources/types'

  defineOptions({ name: 'StreamingResponseTable' })

  export interface StreamingResponseTableProps {
    /** Inline Markdown of each header cell, in column order. */
    headerCells: MarkdownInlineNode[][]
    /** Inline Markdown of each body cell, one array per row. */
    rows: MarkdownInlineNode[][][]
    /** Sources the citations in the cells resolve against. */
    sources?: SourcesItem[]
    /** Test id of the table. */
    testId: string
  }

  type TableRecord = Record<string, MarkdownInlineNode[] | string>

  const props = withDefaults(defineProps<StreamingResponseTableProps>(), {
    sources: () => []
  })

  const DataTable = defineAsyncComponent(() => import('../../../data/data-table/data-table.vue'))

  const columns = computed<TableColumn[]>(() =>
    props.headerCells.map((_, index) => ({ id: `c${index}`, accessorKey: `c${index}` }))
  )
  const data = computed<TableRecord[]>(() =>
    props.rows.map((row, index) => {
      const record: TableRecord = { id: String(index) }
      row.forEach((cell, column) => {
        record[`c${column}`] = cell
      })
      return record
    })
  )

  function nodesOf(value: unknown): MarkdownInlineNode[] {
    return Array.isArray(value) ? (value as MarkdownInlineNode[]) : []
  }

  const ROOT_CLASS =
    'rounded-none bg-transparent [&_thead]:bg-transparent [&_tr]:[--table-row-bg:transparent] data-[header-only]:[&_tr]:border-b-0 ' +
    '[&_:is(th,td):first-child]:ps-0 [&_th]:text-label-md [&_th]:font-(--font-weight-semibold) [&_th]:text-(--text-default)'
</script>

<template>
  <DataTable
    :data="data"
    :columns="columns"
    :data-testid="testId"
    :data-header-only="rows.length === 0 || null"
    :class="ROOT_CLASS"
    wrap-lines
    density="compact"
  >
    <template
      v-for="(cell, index) in headerCells"
      :key="`header-${index}`"
      #[`header-c${index}`]
    >
      <MarkdownInline
        :nodes="cell"
        :sources="sources"
      />
    </template>
    <template
      v-for="column in columns"
      :key="`cell-${column.id}`"
      #[`cell-${column.id}`]="{ value }"
    >
      <MarkdownInline
        :nodes="nodesOf(value)"
        :sources="sources"
      />
    </template>
    <template #empty />
  </DataTable>
</template>
