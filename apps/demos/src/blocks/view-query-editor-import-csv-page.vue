<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { checkRows, type ImportFile, type ImportRow, parseCsv, SKIP } from './view-query-editor.csv-import'
  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import { useImportDrawer } from './view-query-editor.use-import-drawer'
  import ViewQueryEditor, {
    type QueryEditorColumn,
    type QueryEditorRow,
    type QueryEditorTable
  } from './view-query-editor.vue'
  import ImportPreview from './view-query-editor-import-preview.vue'
  import QueryLeaveDialog from './view-query-editor-query-leave-dialog.vue'

  export interface ImportCsvPageProps {
    /** The database name, the page's visually hidden h1. */
    name?: string
    /** Opens the Import drawer on mount. */
    defaultOpen?: boolean
    /** A CSV file read on mount, with its text. Left out, the drawer waits for a file. */
    defaultCsv?: { file: ImportFile; text: string }
    /** The tables of the database. Left out or empty, the page says there are no tables yet. */
    tables?: QueryEditorTable[]
    /** The insert is in flight: the drawer locks and Insert rows spins; it closes when the insert ends with no `error`. */
    importing?: boolean
    /** Why the insert failed; set when it ends, a danger alert shows it and the drawer stays open with the file and mapping. */
    error?: string
    /** The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. */
    deleting?: boolean
    /** Why the delete was refused, shown in the dialog, which stays open for another try. */
    deleteError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<ImportCsvPageProps>(), {
    name: '',
    defaultOpen: false,
    defaultCsv: undefined,
    tables: () => [],
    importing: false,
    error: '',
    deleting: false,
    deleteError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Insert rows: run the request, then pass `tables` with the rows added. `skipped` counts the rows with errors. */
    'import-rows': [table: QueryEditorTable, rows: QueryEditorRow[], skipped: number]
    /** Rows deleted from the table view. */
    'delete-rows': [event: Event, payload: { table: QueryEditorTable; rows: QueryEditorRow[] }]
    /** A table deleted from the table view. */
    'delete-table': [event: Event, table: QueryEditorTable]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
  const selectedTableId = defineModel<string | null>('table', { default: null })
  const selectedTable = computed(
    () =>
      props.tables.find((table) => table.id === selectedTableId.value) ?? props.tables[0] ?? null
  )

  const importOpen = ref(props.defaultOpen)
  const csvPicker = useFilePicker({ accept: '.csv,text/csv' })
  const importFile = ref<ImportFile | null>(null)
  const importFileError = ref('')
  const importHeaders = ref<string[]>([])
  const importRows = ref<ImportRow[]>([])
  const importMapping = ref<Record<string, string>>({})
  const importSubmitted = ref(false)
  const importing = computed(() => props.importing)
  const importFormEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const clearImport = () => {
    importFile.value = null
    importFileError.value = ''
    importHeaders.value = []
    importRows.value = []
    importMapping.value = {}
    importSubmitted.value = false
  }
  const readCsv = (file: ImportFile, text: string) => {
    clearImport()
    importFile.value = file
    const parsed = parseCsv(text, copy.value)
    if ('error' in parsed) {
      importFileError.value = parsed.error
      return
    }
    const { headers, rows } = parsed
    importHeaders.value = headers
    importRows.value = rows
    const columns = selectedTable.value?.columns ?? []
    importMapping.value = Object.fromEntries(
      headers.map((header) => [
        header,
        columns.find((column) => column.name.toLowerCase() === header.toLowerCase())?.name ?? SKIP
      ])
    )
  }
  const onImportFiles = async (files: FileList | File[] | null | undefined) => {
    const file = Array.from(files ?? [])[0]
    if (!file) return
    if (!/\.csv$/i.test(file.name)) {
      clearImport()
      importFile.value = { name: file.name, size: file.size, type: file.type }
      importFileError.value = copy.value.chooseCsv
      return
    }
    readCsv({ name: file.name, size: file.size, type: 'text/csv' }, await file.text())
  }
  const pickCsv = async () => onImportFiles(await csvPicker.open())
  const openImport = (files?: FileList | File[] | null) => {
    clearImport()
    importOpen.value = true
    if (files?.length) onImportFiles(files)
  }
  const onImportCsv = (event: Event) =>
    openImport(event instanceof DragEvent ? event.dataTransfer?.files : null)
  const importTokens = computed(() =>
    importFile.value ? [{ file: importFile.value, error: importFileError.value || undefined }] : []
  )

  const mappingLabel = (value: string) => (value === SKIP ? copy.value.skip : value)
  const columnByName = (name: string) =>
    selectedTable.value?.columns.find((column) => column.name === name) ?? null
  const mappedHeaders = computed(() =>
    importHeaders.value.filter((header) => importMapping.value[header] !== SKIP)
  )
  const targetOf = (header: string) => {
    const name = importMapping.value[header]
    return name === undefined ? null : columnByName(name)
  }
  const duplicateTargets = computed(() => {
    const seen = new Map<string, string[]>()
    for (const header of mappedHeaders.value) {
      const target = importMapping.value[header]
      if (target === undefined) continue
      seen.set(target, [...(seen.get(target) ?? []), header])
    }
    return [...seen].filter(([, headers]) => headers.length > 1).map(([target]) => target)
  })
  const missingRequired = computed(() => {
    const mapped = new Set(mappedHeaders.value.map((header) => importMapping.value[header]))
    return (selectedTable.value?.columns ?? []).filter(
      (column) => column.notNull && !column.primaryKey && !mapped.has(column.name)
    )
  })
  const mappingError = computed(() => {
    if (duplicateTargets.value.length)
      return copy.value.mappingDuplicate(duplicateTargets.value.join(', '))
    if (missingRequired.value.length)
      return copy.value.mappingMissing(
        missingRequired.value.map((column) => column.name).join(', '),
        missingRequired.value.length
      )
    if (!mappedHeaders.value.length) return copy.value.mappingNone
    return ''
  })
  const checkedRows = computed(() =>
    checkRows(importRows.value, mappedHeaders.value, targetOf, copy.value)
  )
  const validRows = computed(() => checkedRows.value.filter((row) => !row.problems.length))
  const failedRows = computed(() => checkedRows.value.filter((row) => row.problems.length))
  const importPreviewColumns = computed(() =>
    mappedHeaders.value
      .map((header) => targetOf(header))
      .filter((column): column is QueryEditorColumn => Boolean(column))
      .map((column) => ({ accessorKey: column.name, header: column.name, minWidth: 120 }))
  )
  const importPreview = computed(() =>
    validRows.value.slice(0, 5).map((row) => ({ __row: `line-${row.line}`, ...row.values }))
  )
  const importFileMissing = computed(() =>
    importSubmitted.value && !importRows.value.length && !importFileError.value
      ? copy.value.chooseCsvToImport
      : ''
  )
  const insertLabel = computed(() => copy.value.insertRowsCount(validRows.value.length))
  const submitImport = () => {
    importSubmitted.value = true
    if (importing.value) return
    if (!importRows.value.length || mappingError.value || !validRows.value.length) return
    const table = props.tables.find((item) => item.id === selectedTable.value?.id)
    if (!table) return
    const inserted: QueryEditorRow[] = validRows.value.map((row, index) => ({
      ...Object.fromEntries(table.columns.map((column) => [column.name, null])),
      ...row.values,
      __k: `import-${row.line}-${index}`
    }))
    emit('import-rows', table, inserted, failedRows.value.length)
  }
  const { guard, requestOpen, settle } = useImportDrawer({
    open: importOpen,
    busy: () => importing.value,
    formEl: importFormEl,
    shortcutLabel: () => copy.value.insertRows,
    shortcutGroup: () => copy.value.shortcutDrawerGroup,
    source: () => ({ file: importFile.value?.name ?? null, mapping: importMapping.value }),
    onDiscard: clearImport
  })
  watch(importing, (now, before) => {
    if (!before || now || props.error) return
    settle()
    importOpen.value = false
  })
  if (props.defaultCsv) readCsv(props.defaultCsv.file, props.defaultCsv.text)
  settle()
</script>

<template>
  <ViewQueryEditor
    data-block="view/view-query-editor"
    v-model:table="selectedTableId"
    v-bind="{ name, tables, deleting, deleteError, labels }"
    @import-csv="onImportCsv"
    @delete-rows="(event, payload) => emit('delete-rows', event, payload)"
    @delete-table="(event, table) => emit('delete-table', event, table)"
  />

  <Drawer
    data-block="view/view-query-editor"
    :open="importOpen"
    size="large"
    side="end"
    :dismissible="!importing"
    :closable="!importing"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="importFormEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.importIntoAriaLabel(selectedTable?.name)"
        novalidate
        @submit.prevent="submitImport"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.importIntoTitle(selectedTable?.name ?? '') }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.importDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--layout-group-gap)"
            severity="danger"
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="importing"
          >
            <legend class="sr-only">{{ copy.importCsv }}</legend>
            <SettingsGroup
              :label="copy.file"
              :hint="copy.fileHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
                <FileDropzone
                  v-if="!importFile"
                  accept=".csv,text/csv"
                  :description="copy.fileDropDescription"
                  @drop="(_event, files) => onImportFiles(files)"
                >
                  <Button
                    type="button"
                    :label="copy.browseFiles"
                    variant="secondary"
                    size="medium"
                    @click="pickCsv"
                  />
                </FileDropzone>
                <FileTokenGroup
                  v-if="importFile"
                  :items="importTokens"
                  @remove="clearImport"
                />
                <p
                  v-if="importFileMissing"
                  class="m-0 text-body-sm text-(--text-danger)"
                >
                  {{ importFileMissing }}
                </p>
              </div>
            </SettingsGroup>

            <template v-if="importRows.length">
              <SettingsGroup
                :label="copy.mapColumns"
                :hint="copy.mapColumnsHint(selectedTable?.name ?? '')"
              >
                <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
                  <Alert
                    v-if="importSubmitted && mappingError"
                    severity="danger"
                    size="small"
                    :label="mappingError"
                  />
                  <ul
                    :aria-label="copy.columnMappingAriaLabel"
                    class="m-0 flex list-none flex-col overflow-hidden rounded-(--shape-control) border border-(--border-default) p-0"
                  >
                    <li
                      v-for="header in importHeaders"
                      :key="header"
                      class="flex flex-wrap items-center gap-(--spacing-sm) border-t border-(--border-muted) px-(--spacing-sm) py-(--spacing-xs) first:border-t-0"
                    >
                      <span class="flex min-w-0 flex-[1_1_10rem] flex-col">
                        <span class="truncate text-body-code-sm text-(--text-default)">{{
                          header
                        }}</span>
                        <span class="truncate text-body-xs text-(--text-muted)">{{
                          copy.example(importRows[0]?.cells[header] || copy.emptyValue)
                        }}</span>
                      </span>
                      <i
                        class="az az-arrow-right shrink-0 text-(--text-muted) rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                      <div class="min-w-0 flex-[1_1_12rem]">
                        <Select
                          v-model="importMapping[header]"
                          :display-value="mappingLabel"
                          size="medium"
                          class="w-full"
                        >
                          <Select.Trigger :aria-label="copy.tableColumnFor(header)" />
                          <Select.Content>
                            <Select.Item :value="SKIP">{{ copy.skip }}</Select.Item>
                            <Select.Group :label="copy.columnsOf(selectedTable?.name ?? '')">
                              <Select.Item
                                v-for="column in selectedTable?.columns ?? []"
                                :key="column.id"
                                :value="column.name"
                              >
                                <span class="flex min-w-0 items-center gap-(--spacing-xs)">
                                  <span class="text-label-code-sm">{{ column.name }}</span>
                                  <span class="truncate text-body-xs text-(--text-muted)"
                                    >{{ column.type
                                    }}{{
                                      column.notNull && !column.primaryKey
                                        ? copy.requiredSuffix
                                        : ''
                                    }}</span
                                  >
                                </span>
                              </Select.Item>
                            </Select.Group>
                          </Select.Content>
                        </Select>
                      </div>
                    </li>
                  </ul>
                </div>
              </SettingsGroup>

              <ImportPreview
                :preview="importPreview"
                :columns="importPreviewColumns"
                :total="checkedRows.length"
                :valid-count="validRows.length"
                :failed-rows="failedRows"
                :submitted="importSubmitted"
                :mapping-error="mappingError"
                :labels="labels"
              />
            </template>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="importing"
            @click="requestOpen(false)"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="importing"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ insertLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <QueryLeaveDialog
    data-block="view/view-query-editor"
    :guard="guard"
  />
</template>
