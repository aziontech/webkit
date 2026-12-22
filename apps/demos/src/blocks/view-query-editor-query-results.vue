<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import CodeBlock from '@aziontech/ui/code-block'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Skeleton from '@aziontech/ui/skeleton'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted, ref, watch } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import type { QueryEditorResult, QueryEditorResultRow } from './view-query-editor.types'

  export interface QueryResultsProps {
    /** What the last query returned; null before a run and while one runs. */
    results: QueryEditorResult | null
    /** A query is in flight. */
    running?: boolean
    /** The status line read by screen readers. */
    resultStatus: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<QueryResultsProps>(), {
    running: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    run: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const { announce } = useAnnouncer()
  onMounted(() => announce(props.resultStatus))
  watch(
    () => props.resultStatus,
    (now) => announce(now)
  )

  const resultColumns = computed<TableColumn[]>(() => {
    if (props.results?.type !== 'rows') return []
    return props.results.columns.map((key, index) => ({
      accessorKey: key,
      header: key,
      principal: index === 0
    }))
  })
  const columnVisibility = ref<Record<string, boolean>>({})
  const shownColumns = computed(() =>
    resultColumns.value.filter((column) => isShown(column.accessorKey))
  )
  const isShown = (key: unknown) => columnVisibility.value[String(key)] !== false
  const isLastShown = (key: unknown) => shownColumns.value.length === 1 && isShown(key)
  const toggleColumn = (_event: Event, key: string | number) => {
    if (isLastShown(key)) return
    columnVisibility.value = { ...columnVisibility.value, [key]: !isShown(key) }
  }
  watch(
    () => resultColumns.value.map((column) => column.header).join('\n'),
    () => {
      columnVisibility.value = {}
    }
  )
  const resultView = ref('table')
  const resultViewOptions = computed(() => [
    { label: copy.value.resultViewTable, value: 'table' },
    { label: copy.value.resultViewJson, value: 'json' }
  ])
  const resultSearch = ref('')
  const messageSeverity = computed(() => (props.results?.type === 'error' ? 'danger' : 'success'))
  const resultRows = computed<QueryEditorResultRow[]>(() =>
    props.results?.type === 'rows' ? props.results.rows : []
  )
  const filteredResultRows = computed(() => {
    const term = resultSearch.value.trim().toLowerCase()
    if (!term) return resultRows.value
    return resultRows.value.filter((row) =>
      Object.entries(row)
        .filter(([key]) => key !== '__k')
        .some(([, value]) => String(value).toLowerCase().includes(term))
    )
  })
  const resultJson = computed(() =>
    JSON.stringify(
      resultRows.value.map(({ __k, ...rest }) =>
        Object.fromEntries(Object.entries(rest).filter(([key]) => isShown(key)))
      ),
      null,
      2
    )
  )
</script>

<template>
  <div class="flex flex-col border-t-(length:--border-width-default) border-(--border-default)">
    <div
      class="flex flex-wrap items-center gapx-(--spacing-xs) bar-md border-b border-(--border-default) px-(--spacing-xs) bar-md"
    >
      <span class="shrink-0 text-heading-2xs text-(--text-default)">{{ copy.results }}</span>
      <div
        class="flex min-w-36 grow basis-(--container-2xs) md:ms-(--spacing-sm) md:max-w-(--container-sm)"
      >
        <Input
          v-model="resultSearch"
          size="medium"
          class="w-full"
          :placeholder="copy.searchResultsPlaceholder"
          :aria-label="copy.searchResultsAriaLabel"
          :disabled="!resultRows.length"
        >
          <template #leading>
            <i
              class="az az-search"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <div class="ms-auto flex items-center gap-(--spacing-xs)">
        <ToggleGroup
          v-model="resultView"
          :options="resultViewOptions"
          :aria-label="copy.resultViewAriaLabel"
        />
        <Tooltip :content="copy.refreshResults">
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :aria-label="copy.refreshResults"
            :loading="running"
            @click="(event: MouseEvent) => emit('run', event)"
          />
        </Tooltip>
        <Tooltip :content="copy.downloadResults">
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :aria-label="copy.downloadResults"
            :disabled="!resultRows.length"
            @click="(event: MouseEvent) => emit('download', event)"
          />
        </Tooltip>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="toggleColumn"
        >
          <DropdownMenu.Trigger>
            <Tooltip :content="copy.toggleColumns">
              <IconButton
                icon="az az-table"
                variant="outline"
                size="medium"
                :aria-label="copy.toggleColumns"
                :disabled="!resultRows.length"
              />
            </Tooltip>
          </DropdownMenu.Trigger>
          <DropdownMenu.Group :label="copy.showColumns">
            <DropdownMenu.Item
              v-for="column in resultColumns"
              :key="column.accessorKey"
              type="checkbox"
              :value="String(column.accessorKey)"
              :label="String(column.header)"
              :selected="isShown(column.accessorKey)"
              :disabled="isLastShown(column.accessorKey)"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </div>
    </div>

    <div class="min-h-(--container-3xs)">
      <div
        v-if="running"
        class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
        aria-busy="true"
      >
        <Skeleton
          v-for="line in 4"
          :key="line"
          height="2rem"
        />
      </div>
      <DataTable
        v-else-if="resultRows.length && resultView === 'table'"
        v-model:column-visibility="columnVisibility"
        :data="filteredResultRows"
        :columns="resultColumns"
        row-key="__k"
        :bordered="false"
      >
        <template #pagination>
          <DataTablePagination
            :page-size="50"
            :page-size-options="[10, 25, 50, 100]"
          />
        </template>
      </DataTable>
      <CodeBlock
        v-else-if="resultRows.length && resultView === 'json'"
        :code="resultJson"
        language="json"
        :copy-aria-label="copy.copyResultsJson"
        :bordered="false"
      />
      <div
        v-else-if="results && (results.type === 'message' || results.type === 'error')"
        class="p-(--spacing-md)"
      >
        <Alert
          :severity="messageSeverity"
          :label="results.text"
        />
      </div>
      <div
        v-else
        class="flex min-h-(--container-3xs) items-center justify-center p-(--spacing-lg)"
      >
        <EmptyState
          :title="results ? copy.noRowsTitle : copy.readyTitle"
          :description="results ? copy.noRowsDescription : copy.readyDescription"
        />
      </div>
    </div>
  </div>
</template>
