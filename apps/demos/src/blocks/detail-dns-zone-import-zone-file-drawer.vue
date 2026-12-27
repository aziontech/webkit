<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import EmptyState from '@aziontech/ui/empty-state'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Textarea from '@aziontech/ui/textarea'
  import { toast } from '@aziontech/ui/toast'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'

  import { DNS_ZONE_COPY, type DnsZoneCopy } from './detail-dns-zone.dns-zone-copy'
  import { parseZoneFile, type ZoneLine } from './detail-dns-zone.dns-zone-file'
  import type { DnsZoneDetailRecord } from './detail-dns-zone.vue'

  export interface ImportZoneFileDrawerProps {
    /** Zone file text the drawer opens with; empty starts blank. */
    defaultText?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DnsZoneCopy>
  }

  const props = withDefaults(defineProps<ImportZoneFileDrawerProps>(), {
    defaultText: '',
    labels: () => ({})
  })

  const importOpen = defineModel<boolean>('open', { required: true })
  const rows = defineModel<DnsZoneDetailRecord[]>('records', { required: true })

  const copy = computed<DnsZoneCopy>(() => ({ ...DNS_ZONE_COPY, ...props.labels }))
  const sourceId = useId()
  const textId = useId()
  const previewId = useId()

  const zoneText = ref(props.defaultText)
  const zoneSource = ref(copy.value.pastedSource)
  const zoneFilePicker = useFilePicker({ accept: '.zone,.txt,.db,text/plain' })
  const dropError = ref('')
  const parsedText = ref(props.defaultText)
  let parseTimer: ReturnType<typeof setTimeout> | undefined
  watch(zoneText, (text) => {
    clearTimeout(parseTimer)
    if (text === parsedText.value) return
    parseTimer = setTimeout(() => {
      parsedText.value = text
    }, 250)
  })
  const parsed = computed(() => parseZoneFile(parsedText.value, copy.value))
  const readyLines = computed(() => parsed.value.lines.filter((entry) => entry.status === 'ready'))
  const errorLines = computed(() => parsed.value.lines.filter((entry) => entry.status === 'error'))
  const skippedLines = computed(() =>
    parsed.value.lines.filter((entry) => entry.status === 'skipped')
  )
  const previewColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'line', header: copy.value.columnLine, minWidth: 64 },
    { accessorKey: 'name', header: copy.value.columnName, principal: true },
    { accessorKey: 'type', header: copy.value.columnType, minWidth: 80 },
    { accessorKey: 'value', header: copy.value.columnValue, grow: 2 },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 104 }
  ])
  const statusTag = computed<Record<ZoneLine['status'], { label: string; severity: TagSeverity }>>(
    () => ({
      ready: { label: copy.value.lineReady, severity: 'success' },
      skipped: { label: copy.value.lineSkipped, severity: 'neutral' },
      error: { label: copy.value.lineError, severity: 'danger' }
    })
  )

  const readFile = async (file: File | undefined) => {
    if (!file) return
    dropError.value = ''
    const text = await file.text()
    if (!parseZoneFile(text, copy.value).lines.length) {
      dropError.value = copy.value.noRecordsIn(file.name)
      return
    }
    clearTimeout(parseTimer)
    parsedText.value = text
    zoneText.value = text
    zoneSource.value = file.name
  }
  const onDrop = (_event: DragEvent, files: File[]) => readFile(files[0])
  const onReject = () => {
    dropError.value = copy.value.dropRejected
  }
  const pickZoneFile = async () => {
    const [file] = await zoneFilePicker.open()
    if (file) readFile(file)
  }
  const onPaste = () => {
    zoneSource.value = copy.value.pastedSource
  }

  const FIRST_RECORD_ID = 424000
  const nextRecordId = () =>
    Math.max(FIRST_RECORD_ID, ...rows.value.map((row) => Number(row.id) || 0)) + 1

  const runImport = () => {
    clearTimeout(parseTimer)
    parsedText.value = zoneText.value
    if (!readyLines.value.length) return
    const firstId = nextRecordId()
    const added: DnsZoneDetailRecord[] = readyLines.value.map((entry, offset) => ({
      id: String(firstId + offset),
      name: entry.name,
      type: entry.type,
      value: entry.value,
      ttl: entry.ttl,
      policy: 'simple',
      weight: null,
      description: ''
    }))
    rows.value = [...rows.value, ...added]
    importOpen.value = false
    const left = errorLines.value.length
    toast.success(copy.value.importedToast(added.length, zoneSource.value), {
      description: left ? copy.value.leftOutToast(left) : copy.value.answeringToast
    })
  }
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const footerEl = ref<{ $el?: HTMLElement } | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.importShortcut,
    group: copy.value.shortcutGroup,
    element: () => footerEl.value?.$el ?? null,
    when: () => importOpen.value && readyLines.value.length > 0,
    handler: runImport
  })

  onBeforeUnmount(() => clearTimeout(parseTimer))
</script>

<template>
  <Drawer
    data-block="detail/detail-dns-zone"
    v-model:open="importOpen"
    side="end"
    size="large"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <DrawerTitle>{{ copy.importTitle }}</DrawerTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-lg)">
          <DrawerDescription>
            {{ copy.importDescription }}
          </DrawerDescription>

          <section
            :aria-labelledby="sourceId"
            class="flex flex-col gap-(--spacing-sm)"
          >
            <h3
              :id="sourceId"
              class="m-0 text-label-md text-(--text-default)"
            >
              {{ copy.zoneFileHeading }}
            </h3>
            <FileDropzone
              :title="copy.dropTitle"
              :description="copy.dropDescription"
              accept=".zone,.txt,.db,text/plain"
              :multiple="false"
              icon="az az-file-import"
              :invalid="Boolean(dropError)"
              @drop="onDrop"
              @reject="onReject"
            >
              <Button
                :label="copy.browseFiles"
                variant="secondary"
                size="medium"
                @click="pickZoneFile"
              />
            </FileDropzone>
            <FieldError v-if="dropError">{{ dropError }}</FieldError>
            <Field>
              <Field.Label :for="textId">
                <span class="text-(--text-muted)">{{ copy.pasteLabel }}</span>
              </Field.Label>
              <Textarea
                :id="textId"
                v-model="zoneText"
                class="w-full"
                :rows="8"
                monospace
                :placeholder="copy.pastePlaceholder"
                @paste="onPaste"
              />
            </Field>
          </section>

          <section
            :aria-labelledby="previewId"
            class="flex flex-col gap-(--spacing-sm)"
          >
            <div class="flex flex-wrap items-baseline justify-between gap-(--spacing-xs)">
              <h3
                :id="previewId"
                class="m-0 text-label-md text-(--text-default)"
              >
                {{ copy.previewHeading }}
              </h3>
              <p
                role="status"
                class="m-0 text-body-sm text-(--text-muted)"
              >
                {{ copy.previewSummary(readyLines.length, skippedLines.length, errorLines.length) }}
              </p>
            </div>
            <Alert
              v-if="errorLines.length"
              severity="danger"
            >
              {{ copy.linesBlocked(errorLines.length, errorLines[0]?.line) }}
              {{ copy.linesBlockedHint }}
            </Alert>
            <Card :padded="false">
              <template #default>
                <DataTable
                  :data="parsed.lines"
                  :columns="previewColumns"
                  row-key="line"
                  :bordered="false"
                  :aria-label="copy.previewLabel"
                >
                  <template #empty>
                    <EmptyState
                      size="small"
                      :title="copy.previewEmptyTitle"
                      :description="copy.previewEmptyDescription"
                    />
                  </template>
                  <template #cell-name="{ value }">
                    <span class="text-body-code-sm">{{ value ?? '—' }}</span>
                  </template>
                  <template #cell-value="{ row }">
                    <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                      <span
                        v-if="row.value"
                        class="truncate text-body-code-sm"
                        ><bdi dir="ltr">{{ row.value }}</bdi></span
                      >
                      <span
                        v-if="row.reason"
                        class="text-body-xs"
                        :class="
                          row.status === 'error' ? 'text-(--text-danger)' : 'text-(--text-muted)'
                        "
                        >{{ row.reason }}</span
                      >
                    </span>
                  </template>
                  <template #cell-status="{ value }">
                    <StatusIndicator
                      :label="statusTag[value].label"
                      :severity="statusTag[value].severity"
                    />
                  </template>
                  <template #pagination>
                    <DataTablePagination :page-size="10" />
                  </template>
                </DataTable>
              </template>
            </Card>
          </section>
        </div>
      </PanelBody>
      <PanelFooter ref="footerEl">
        <Button
          :label="copy.cancel"
          variant="outline"
          @click="importOpen = false"
        />
        <Button
          variant="primary"
          :disabled="!readyLines.length"
          :aria-keyshortcuts="
            shortcutsEnabled && readyLines.length ? toAriaKeyshortcuts('meta+enter') : undefined
          "
          @click="runImport"
        >
          {{ copy.importRecords(readyLines.length) }}
          <Kbd
            v-if="readyLines.length"
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </Button>
      </PanelFooter>
    </DrawerContent>
  </Drawer>
</template>
