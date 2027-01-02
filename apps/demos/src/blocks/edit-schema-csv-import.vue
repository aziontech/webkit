<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type { SchemaEditorCsvFile } from './edit-schema.vue'

  const props = withDefaults(
    defineProps<{
      file: SchemaEditorCsvFile | null
      tokens: { file: SchemaEditorCsvFile; error: string | undefined }[]
      headers: readonly string[]
      rows: readonly Readonly<Record<string, string>>[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    files: [files: FileList | File[] | null]
    pick: []
    remove: []
  }>()

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const previewColumns = computed(() =>
    props.headers.map((header): TableColumn => ({ accessorKey: header, header, minWidth: 120 }))
  )
  const preview = computed(() =>
    props.rows.slice(0, 5).map((row, index) => ({ __row: `r${index}`, ...row }))
  )
</script>

<template>
  <SettingsGroup
    :label="copy.csvGroup"
    :hint="copy.csvGroupHint"
  >
    <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
      <FileDropzone
        v-if="!file"
        accept=".csv,text/csv"
        :description="copy.csvDropDescription"
        @drop="(_event, files) => emit('files', files)"
      >
        <Button
          type="button"
          :label="copy.browseFiles"
          variant="secondary"
          size="medium"
          @click="emit('pick')"
        />
      </FileDropzone>
      <FileTokenGroup
        v-if="file"
        :items="tokens"
        @remove="emit('remove')"
      />
      <template v-if="rows.length">
        <p class="m-0 text-body-sm text-(--text-muted)">
          {{ copy.csvRead(headers.length, rows.length, preview.length) }}
        </p>
        <DataTable
          :data="preview"
          :columns="previewColumns"
          row-key="__row"
          :bordered="true"
          :aria-label="copy.csvPreview"
        />
      </template>
    </div>
  </SettingsGroup>
</template>
