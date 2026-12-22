<script setup lang="ts">
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tree, { type TreeItem } from '@aziontech/ui/tree'
  import { computed, ref } from 'vue'

  import { SOURCE_COPY, type SourceCopy } from './detail-source.source-copy'

  export interface SourceFilesPaneProps {
    /** The file tree, folders first. */
    items: TreeItem[]
    /** Heading of the pane. */
    title: string
    /** The tree is loading. */
    loading?: boolean
    /** Why the tree failed to load. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SourceCopy>
  }

  const props = withDefaults(defineProps<SourceFilesPaneProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'item-click': [event: MouseEvent | KeyboardEvent, item: TreeItem]
  }>()

  defineSlots<{
    /** Controls at the end of the heading row. */
    actions(): unknown
  }>()

  const selectedKey = defineModel<string>('selectedKey', { default: '' })
  const openKeys = defineModel<string[]>('openKeys', { default: () => [] })

  const copy = computed<SourceCopy>(() => ({ ...SOURCE_COPY, ...props.labels }))

  const search = ref('')
  const query = computed(() => search.value.trim().toLowerCase())

  const filter = (items: TreeItem[]): TreeItem[] =>
    items.flatMap((item) => {
      if (item.children) {
        const children = filter(item.children)
        return children.length ? [{ ...item, children }] : []
      }
      return item.id.toLowerCase().includes(query.value) ? [item] : []
    })

  const folderIds = (items: TreeItem[]): string[] =>
    items.flatMap((item) => (item.children ? [item.id, ...folderIds(item.children)] : []))

  const noMatch = computed(() => (query.value ? copy.value.noMatch(search.value.trim()) : ''))
  const visibleItems = computed(() => (query.value ? filter(props.items) : props.items))
  const visibleOpenKeys = computed({
    get: () => (query.value ? folderIds(visibleItems.value) : openKeys.value),
    set: (keys: string[]) => {
      if (!query.value) openKeys.value = keys
    }
  })
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col bg-(--bg-surface)">
    <div
      class="flex flex-col gap-(--spacing-sm) border-b border-(--border-default) p-(--spacing-sm)"
    >
      <div class="flex min-h-(--height-control-md) items-center justify-between gap-(--spacing-xs)">
        <h2 class="m-0 text-heading-2xs text-(--text-default)">{{ title }}</h2>
        <slot name="actions" />
      </div>
      <Input
        v-model="search"
        size="medium"
        class="w-full"
        :placeholder="copy.goToFile"
        :aria-label="copy.goToFile"
        autocomplete="off"
        :spellcheck="false"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>
    </div>
    <ScrollArea
      fade
      tabindex="-1"
      class="min-h-0 flex-1"
    >
      <div class="p-(--spacing-xs)">
        <Tree
          v-model:selected-key="selectedKey"
          v-model:open-keys="visibleOpenKeys"
          :items="visibleItems"
          selectable
          size="medium"
          :loading="loading"
          :error="error"
          :empty-title="copy.noFilesTitle"
          :empty-description="copy.noFilesDescription"
          :no-match="noMatch"
          :aria-label="title"
          @retry="(event: MouseEvent) => emit('retry', event)"
          @item-click="(event, item) => emit('item-click', event, item)"
        />
      </div>
    </ScrollArea>
  </div>
</template>
