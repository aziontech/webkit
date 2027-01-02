<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, watch } from 'vue'

  import type { CheckedRow } from './view-query-editor.csv-import'
  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'

  export interface ImportPreviewProps {
    /** The first rows that will be inserted, keyed by table column. */
    preview: Record<string, unknown>[]
    /** The table columns the preview shows. */
    columns: TableColumn[]
    /** How many CSV rows were read. */
    total: number
    /** How many rows pass every check. */
    validCount: number
    /** The rows that fail a check, with their problems. */
    failedRows: CheckedRow[]
    /** Import was pressed. */
    submitted?: boolean
    /** Why the column mapping cannot import. */
    mappingError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<ImportPreviewProps>(), {
    submitted: false,
    mappingError: '',
    labels: () => ({})
  })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const readiness = computed(() =>
    [
      copy.value.readyToInsert(props.validCount, props.total),
      props.failedRows.length ? copy.value.rowsSkipped(props.failedRows.length) : ''
    ]
      .filter(Boolean)
      .join(' ')
  )

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(readiness, (now) => announce(now))
</script>

<template>
  <SettingsGroup
    :label="copy.checkRows"
    :hint="copy.checkRowsHint"
  >
    <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
      <p class="m-0 text-body-sm text-(--text-default)">
        {{ copy.readyToInsert(validCount, total) }}
        <template v-if="failedRows.length">{{ copy.rowsSkipped(failedRows.length) }}</template>
      </p>
      <Alert
        v-if="submitted && !mappingError && !validCount"
        severity="danger"
        size="small"
        :label="copy.everyRowFails"
      />
      <ul
        v-if="failedRows.length"
        :aria-label="copy.rowsWithErrorsAriaLabel"
        class="m-0 flex list-none flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--danger-border) p-(--spacing-sm)"
      >
        <li
          v-for="row in failedRows.slice(0, 10)"
          :key="row.line"
          class="flex gap-(--spacing-xs) text-body-sm text-(--text-default)"
        >
          <i
            class="az az-circle-x mt-(--spacing-2xs) shrink-0 text-(--danger-mark)"
            aria-hidden="true"
          />
          <span
            ><span class="text-label-sm">{{ copy.lineLabel(row.line) }}</span>
            {{ row.problems.join(' ') }}</span
          >
        </li>
        <li
          v-if="failedRows.length > 10"
          class="text-body-xs text-(--text-muted)"
        >
          {{ copy.andMore(failedRows.length - 10) }}
        </li>
      </ul>
      <template v-if="preview.length">
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ copy.firstRows(preview.length) }}
        </p>
        <DataTable
          :data="preview"
          :columns="columns"
          row-key="__row"
          :bordered="true"
          density="compact"
          :aria-label="copy.importPreviewAriaLabel"
        />
      </template>
    </div>
  </SettingsGroup>
</template>
