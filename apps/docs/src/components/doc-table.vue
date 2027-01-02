<script setup lang="ts">
  import DataTable from '@aziontech/ui/data-table'
  import type { TableColumn } from '@aziontech/ui/table'
  import { computed } from 'vue'

  import { type HtmlAlign, plainText } from '../lib/html-tables'
  import { isCodeCell, isPlainHeader, unionCell } from '../lib/type-values'
  import RawHtml from './raw-html.vue'
  import UnionValues from './union-values.vue'

  const props = withDefaults(
    defineProps<{ head: string[]; rows: string[][]; align?: HtmlAlign[]; caption?: string }>(),
    { align: () => [], caption: '' }
  )

  const width = computed(() => Math.max(props.head.length, ...props.rows.map((row) => row.length)))

  const lead = computed(() => plainText(props.head[0] ?? ''))

  const columns = computed<(TableColumn & { id: string })[]>(() =>
    Array.from({ length: width.value }, (_, position) => {
      const header = plainText(props.head[position] ?? '')
      return {
        id: `c${position}`,
        accessorKey: `c${position}`,
        header,
        align: props.align[position] ?? 'start',
        grow: position === width.value - 1 ? 3 : 2,
        resizable: false,
        stackedLabel: !header || isPlainHeader(header, lead.value) ? 'hidden' : 'above'
      }
    })
  )

  const data = computed(() =>
    props.rows.map((row, index) => ({
      id: String(index),
      ...Object.fromEntries(row.map((cell, position) => [`c${position}`, cell]))
    }))
  )

  const text = (value: unknown) => String(value ?? '')
</script>

<template>
  <div
    data-doc-chrome
    :style="{ '--doc-table-row-count': rows.length }"
    class="my-(--spacing-md) [content-visibility:auto] [contain-intrinsic-block-size:auto_calc(var(--doc-table-row-count)*7rem)] md:[contain-intrinsic-block-size:auto_calc(var(--doc-table-row-count)*3.5rem)]"
  >
    <DataTable
      :data="data"
      :columns="columns"
      bordered
      wrap-lines
      stackable
      :aria-label="caption || undefined"
    >
      <template
        v-for="(column, position) in columns"
        :key="column.id"
        #[`cell-${column.id}`]="{ value }"
      >
        <span
          :data-lead="position === 0 || null"
          :data-plain="(position > 0 && column.stackedLabel === 'hidden') || null"
          :data-code="isCodeCell(text(value)) || null"
          :data-union="unionCell(text(value)).length > 0 || null"
          class="group/value min-w-0 text-body-sm wrap-anywhere @max-lg/table:data-plain:text-(--text-muted) @max-lg/table:data-union:sr-only"
        >
          <RawHtml
            tag="span"
            class="text-body-sm [&_code]:rounded-(--shape-control) [&_code]:bg-(--bg-hover) [&_code]:px-(--spacing-2xs) [&_code]:text-label-code-sm [&_code]:text-(--text-default) [&_code]:inset-ring [&_code]:inset-ring-(--border-default) [&_code]:box-decoration-clone [&_code]:forced-colors:border @max-lg/table:[&_code]:bg-transparent @max-lg/table:[&_code]:px-0 @max-lg/table:[&_code]:inset-ring-0 @max-lg/table:[&_code]:forced-colors:border-0 @max-lg/table:group-data-lead/value:[&_code]:text-label-code-md @max-lg/table:group-data-code/value:group-data-plain/value:[&_code]:text-(--text-muted)"
            :html="text(value)"
          />
        </span>
        <UnionValues
          v-if="unionCell(text(value)).length"
          :values="unionCell(text(value))"
        />
      </template>
    </DataTable>
  </div>
</template>
