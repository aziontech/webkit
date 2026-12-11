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
  import { sampleCsvOnStart, sampleTablesWithSubscribers } from './view-query-editor.sample'
  import { useImportDrawer } from './view-query-editor.use-import-drawer'
  import ViewQueryEditor, {
    type QueryEditorColumn,
    type QueryEditorRow,
    type QueryEditorTable
  } from './view-query-editor.vue'
  import ImportPreview from './view-query-editor-import-preview.vue'
  import QueryLeaveDialog from './view-query-editor-query-leave-dialog.vue'

  export interface ImportCsvPageProps {
    /** Opens the Import drawer on mount, with the sample CSV read. */
    defaultOpen?: boolean
    /** The tables of the database. Left out, the sample renders. */
    tables?: QueryEditorTable[]
    /** The insert is in flight: the drawer locks and Insert rows spins; it closes when the insert ends with no `error`. */
    importing?: boolean
    /** Why the insert failed; set when it ends, the drawer stays open with the file and mapping. */
    error?: string
  }

  const props = withDefaults(defineProps<ImportCsvPageProps>(), {
    defaultOpen: false,
    tables: undefined,
    importing: false,
    error: ''
  })

  const emit = defineEmits<{
    /** Insert rows: run the request, then pass `tables` with the rows added. `skipped` counts the rows with errors. */
    'import-rows': [table: QueryEditorTable, rows: QueryEditorRow[], skipped: number]
    /** Rows deleted from the table view. */
    'delete-rows': [event: Event, payload: { table: QueryEditorTable; rows: QueryEditorRow[] }]
    /** A table deleted from the table view. */
    'delete-table': [event: Event, table: QueryEditorTable]
  }>()

  const tables = computed(() => props.tables ?? sampleTablesWithSubscribers)
  const selectedTableId = ref<string | null>('tbl-subscribers')
  const selectedTable = computed(
    () =>
      tables.value.find((table) => table.id === selectedTableId.value) ?? tables.value[0] ?? null
  )
  const onDeleteRows = (
    event: Event,
    payload: { table: QueryEditorTable; rows: QueryEditorRow[] }
  ) => emit('delete-rows', event, payload)
  const onDeleteTable = (event: Event, table: QueryEditorTable) =>
    emit('delete-table', event, table)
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
    const parsed = parseCsv(text)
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
      importFileError.value = 'Choose a .csv file.'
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

  const mappingLabel = (value: string) => (value === SKIP ? 'Skip' : value)
  const columnByName = (name: string) =>
    selectedTable.value?.columns.find((column) => column.name === name) ?? null
  const mappedHeaders = computed(() =>
    importHeaders.value.filter((header) => importMapping.value[header] !== SKIP)
  )
  const targetOf = (header: string) => columnByName(importMapping.value[header])
  const duplicateTargets = computed(() => {
    const seen = new Map<string, string[]>()
    for (const header of mappedHeaders.value) {
      const target = importMapping.value[header]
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
      return `Two CSV columns go to ${duplicateTargets.value.join(', ')}. Map each table column once.`
    if (missingRequired.value.length)
      return `Map a CSV column to ${missingRequired.value.map((column) => column.name).join(', ')}: ${missingRequired.value.length === 1 ? 'it cannot' : 'they cannot'} be empty.`
    if (!mappedHeaders.value.length) return 'Map at least one CSV column to the table.'
    return ''
  })
  const checkedRows = computed(() => checkRows(importRows.value, mappedHeaders.value, targetOf))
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
      ? 'Choose a CSV file to import.'
      : ''
  )
  const insertLabel = computed(() =>
    validRows.value.length
      ? `Insert ${validRows.value.length} ${validRows.value.length === 1 ? 'row' : 'rows'}`
      : 'Insert rows'
  )
  const submitImport = () => {
    importSubmitted.value = true
    if (importing.value) return
    if (!importRows.value.length || mappingError.value || !validRows.value.length) return
    const table = tables.value.find((item) => item.id === selectedTable.value?.id)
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
    source: () => ({ file: importFile.value?.name ?? null, mapping: importMapping.value }),
    onDiscard: clearImport
  })
  watch(importing, (now, before) => {
    if (!before || now || props.error) return
    settle()
    importOpen.value = false
  })
  readCsv(sampleCsvOnStart.file, sampleCsvOnStart.text)
  settle()
</script>

<template>
  <ViewQueryEditor
    v-model:table="selectedTableId"
    :tables="tables"
    @import-csv="onImportCsv"
    @delete-rows="onDeleteRows"
    @delete-table="onDeleteTable"
  />

  <Drawer
    :open="importOpen"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="importFormEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="`Import data into ${selectedTable?.name ?? 'the table'}`"
        novalidate
        @submit.prevent="submitImport"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>Import data into {{ selectedTable?.name }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              Read a CSV file, choose the table column each CSV column fills, check the rows, then
              insert them. Rows with errors are skipped.
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="importing"
          >
            <legend class="sr-only">Import data from CSV</legend>
            <SettingsGroup
              label="File"
              hint="One .csv file whose first line names its columns."
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
                <FileDropzone
                  v-if="!importFile"
                  accept=".csv,text/csv"
                  description="One .csv file, comma-separated, up to 10 MB."
                  @drop="(_event, files) => onImportFiles(files)"
                >
                  <Button
                    type="button"
                    label="Browse files"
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
                  class="m-0 text-body-sm text-(--danger-foreground)"
                >
                  {{ importFileMissing }}
                </p>
              </div>
            </SettingsGroup>

            <template v-if="importRows.length">
              <SettingsGroup
                label="Map columns"
                :hint="`Choose the column of ${selectedTable?.name} each CSV column fills, or Skip it. Columns left out take NULL or their default.`"
              >
                <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
                  <Alert
                    v-if="importSubmitted && mappingError"
                    severity="danger"
                    size="small"
                    :label="mappingError"
                  />
                  <ul
                    aria-label="Column mapping"
                    class="m-0 flex list-none flex-col overflow-hidden rounded-(--shape-control) border border-(--border-muted) p-0"
                  >
                    <li
                      v-for="header in importHeaders"
                      :key="header"
                      class="flex flex-wrap items-center gap-(--spacing-sm) border-t border-(--border-muted) px-(--spacing-sm) py-(--spacing-xs) first:border-t-0"
                    >
                      <span class="flex min-w-0 flex-[1_1_10rem] flex-col">
                        <span class="truncate text-label-code-sm text-(--text-default)">{{
                          header
                        }}</span>
                        <span class="truncate text-body-xs text-(--text-muted)"
                          >e.g. {{ importRows[0].cells[header] || 'empty' }}</span
                        >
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
                          <Select.Trigger :aria-label="`Table column for ${header}`" />
                          <Select.Content>
                            <Select.Item :value="SKIP">Skip</Select.Item>
                            <Select.Group :label="`Columns of ${selectedTable?.name}`">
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
                                      column.notNull && !column.primaryKey ? ', required' : ''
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
              />
            </template>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              type="button"
              label="Cancel"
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
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <QueryLeaveDialog :guard="guard" />
</template>
