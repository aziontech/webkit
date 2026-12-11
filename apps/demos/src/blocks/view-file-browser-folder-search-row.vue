<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import TableSearch from '@aziontech/ui/table-search'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { FILE_BROWSER_COPY, type FileBrowserCopy } from './view-file-browser.file-browser-copy'

  const props = withDefaults(
    defineProps<{
      loading: boolean
      exportable: boolean
      disabled?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FileBrowserCopy>
    }>(),
    { disabled: false, labels: () => ({}) }
  )

  const search = defineModel<string>('search', { default: '' })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    download: [event: MouseEvent]
  }>()

  const copy = computed<FileBrowserCopy>(() => ({ ...FILE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <div class="flex w-full items-center gap-(--spacing-xs)">
    <div class="flex flex-1">
      <Input
        v-if="disabled"
        size="medium"
        :placeholder="copy.searchPlaceholder"
        :aria-label="copy.searchAriaLabel"
        disabled
        class="w-full"
      >
        <template #leading>
          <i
            class="az az-search text-button-md"
            aria-hidden="true"
          />
        </template>
      </Input>
      <TableSearch
        v-else
        v-model="search"
        size="medium"
        :placeholder="copy.searchPlaceholder"
        class="w-full"
      />
    </div>
    <Tooltip
      :content="copy.refresh"
      class="shrink-0"
    >
      <IconButton
        icon="az az-refresh"
        variant="outline"
        size="medium"
        :loading="loading"
        :aria-label="copy.refresh"
        @click="(event: MouseEvent) => emit('refresh', event)"
      />
    </Tooltip>
    <Tooltip
      :content="copy.downloadCsv"
      class="shrink-0"
    >
      <IconButton
        icon="az az-download"
        variant="outline"
        size="medium"
        :disabled="disabled || !exportable"
        :aria-label="copy.downloadCsv"
        @click="(event: MouseEvent) => emit('download', event)"
      />
    </Tooltip>
    <CollectionPreferences
      :sections="['columns']"
      :disabled="disabled"
      class="shrink-0"
    />
  </div>
</template>
