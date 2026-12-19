<script setup lang="ts">
  import { computed, nextTick, provide, ref, shallowRef, useAttrs, useId, watch } from 'vue'

  import { useControllable } from '../../../composables/use-controllable'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import ListState from '../../feedback/list-state/list-state.vue'
  import Dialog from '../dialog/dialog.vue'
  import DialogContent from '../dialog/dialog-content.vue'
  import DialogTitle from '../dialog/dialog-title.vue'
  import PanelHeader from '../panel/panel-header.vue'
  import { useCommandActive } from './composables/use-command-active'
  import { useCommandDataWindow } from './composables/use-command-data-window'
  import { useCommandOrder } from './composables/use-command-order'
  import { useCommandPages } from './composables/use-command-pages'
  import { useCommandRegistry } from './composables/use-command-registry'
  import { useCommandShortcut } from './composables/use-command-shortcut'
  import { useCommandView } from './composables/use-command-view'
  import {
    CommandInjectionKey,
    type CommandItemData,
    type CommandItemValue,
    type CommandRegisteredItem
  } from './injection-key'
  import CommandClearSearch from './parts/command-clear-search.vue'

  defineOptions({ name: 'Command', inheritAttrs: false })

  export interface CommandProps {
    /** Initial open state when uncontrolled. */
    defaultOpen?: boolean
    /** When true, backdrop click and Escape close the palette. */
    dismissible?: boolean
    /** Global `'+'`-delimited shortcut that toggles the palette (matched against Ctrl on non-macOS). */
    shortcut?: string
    /** Items as data, rendered through Command.Item (and Command.Group by their group field) when Command.List has no slot content. */
    items?: CommandItemData[]
    /** The list is loading: a loading row shows below the list and the list carries aria-busy. */
    loading?: boolean
    /** Message of a failed load. Non-empty shows it with a Try again button that emits retry. */
    error?: string
    /** More items exist after the last one: a Load more button emits load-more. */
    moreRows?: boolean
    /** The next items are loading: a loading-more row replaces the Load more button. */
    loadingMore?: boolean
    /** Items the next load brings. Above zero Load more reads Load N more. */
    moreCount?: number
    /** Title shown when there are no items and no query narrows them. Empty uses the locale catalog. */
    emptyTitle?: string
    /** Supporting line under the empty title. */
    emptyDescription?: string
    /** Text shown when the query leaves no items. Empty uses the locale catalog. */
    noMatch?: string
  }

  const props = withDefaults(defineProps<CommandProps>(), {
    defaultOpen: false,
    dismissible: true,
    shortcut: 'meta+k',
    items: () => [],
    loading: false,
    error: '',
    moreRows: false,
    loadingMore: false,
    moreCount: 0,
    emptyTitle: '',
    emptyDescription: '',
    noMatch: ''
  })

  const emit = defineEmits<{
    select: [event: globalThis.MouseEvent | globalThis.KeyboardEvent, value: CommandItemValue]
    retry: [event: MouseEvent]
    'load-more': [event: MouseEvent]
  }>()

  /** Controlled open state. Use with v-model:open; while unbound the palette starts at defaultOpen. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  /** Current page name; `''` is the first page. Use with v-model:page-key. */
  const pageModel = defineModel<string>('pageKey', { default: '' })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ command: en.command })
  const uid = useId()
  const listId = `${uid}-list`

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command')

  const openProp = computed<boolean | undefined>(() => openModel.value)

  const isOpen = useControllable({
    prop: openProp,
    defaultProp: props.defaultOpen,
    onChange: (value: boolean) => {
      openModel.value = value
    }
  })

  const query = ref('')
  const registry = useCommandRegistry()
  const registered = registry.items
  const previousActiveEl = ref<HTMLElement | null>(null)
  let pageChangedWhileClosed = false
  const emptyParts = shallowRef(0)
  const dataWindow = useCommandDataWindow()

  const { ranking, capped, groupStats, visibleItems, navigableItems } = useCommandOrder(
    registered,
    query,
    registry.refresh,
    dataWindow.ordered
  )

  const visibleCount = computed(() => dataWindow.count(computed(() => visibleItems.value.length)))

  const pages = useCommandPages(pageModel, query, (name) => {
    pageModel.value = name
    nextTick(() => resetActive())
  })
  const active = useCommandActive(navigableItems, query, pages.popPage, dataWindow.reveal)
  const { activeValue, resetActive } = active

  function setOpen(value: boolean) {
    isOpen.set(value)
  }

  function registerItem(item: CommandRegisteredItem) {
    const unregister = registry.register(item)
    return () => {
      unregister()
      if (activeValue.value !== item.value) return
      if (isOpen.value) resetActive()
      else active.setActive(null)
    }
  }

  function close() {
    setOpen(false)
  }

  useCommandShortcut(
    () => props.shortcut,
    () => setOpen(!isOpen.value)
  )

  const noMatchState = computed(
    () => !props.loading && !props.error && ranking.value && visibleCount.value === 0
  )
  const noMatchText = computed(() => props.noMatch || t('command.noMatch'))
  const hideListStateNoMatch = computed(() => noMatchState.value && emptyParts.value > 0)

  function registerEmpty() {
    emptyParts.value += 1
    return () => {
      emptyParts.value -= 1
    }
  }

  const activeId = computed(
    () => registered.value.find((item) => item.value === activeValue.value)?.id
  )

  watch(activeValue, (value) => {
    if (value === null) return
    void nextTick(() => {
      const item = registered.value.find((entry) => entry.value === value)
      item?.el.value?.scrollIntoView?.({ block: 'nearest' })
    })
  })

  watch(query, () => {
    resetActive()
    nextTick(() => resetActive())
  })

  watch(navigableItems, (items) => {
    if (!isOpen.value || activeValue.value === null) return
    if (!items.some((item) => item.value === activeValue.value)) resetActive()
  })

  watch(
    () => isOpen.value,
    (open, wasOpen) => {
      if (open) {
        previousActiveEl.value =
          typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null
        query.value = ''
        if (!pageChangedWhileClosed) pageModel.value = ''
        pageChangedWhileClosed = false
        pages.resetPages()
        nextTick(() => resetActive())
      } else if (wasOpen) {
        nextTick(() => previousActiveEl.value?.focus?.())
      }
    }
  )

  watch(pageModel, () => {
    if (!isOpen.value) pageChangedWhileClosed = true
  })

  provide(CommandInjectionKey, {
    ...pages,
    ...active,
    testId: testId.value,
    query,
    setQuery: (value: string) => {
      query.value = value
    },
    isOpen: computed(() => isOpen.value),
    listId,
    close,
    select: (event: globalThis.MouseEvent | globalThis.KeyboardEvent, value: CommandItemValue) => {
      emit('select', event, value)
      close()
    },
    registerItem,
    activeId,
    hasVisibleItems: computed(() => visibleCount.value > 0),
    groupHasVisibleItems: (groupId: string) => groupStats.value.get(groupId)?.visible ?? false,
    isCapped: (itemId: string) => capped.value.has(itemId),
    ...useCommandView(),
    ranking,
    groupOrder: (groupId: string) => {
      const order = groupStats.value.get(groupId)?.order ?? 0
      return Number.isFinite(order) ? order : 0
    },
    leadingGroupId: computed(() =>
      ranking.value ? (visibleItems.value[0]?.groupId ?? null) : null
    ),
    items: computed(() => props.items),
    busy: computed(() => props.loading || props.loadingMore),
    noMatch: noMatchState,
    noMatchText,
    registerEmpty,
    registerDataWindow: dataWindow.register
  })
</script>

<template>
  <Dialog
    data-slot="command"
    v-bind="$attrs"
    :open="isOpen"
    :dismissible="dismissible"
    :data-testid="testId"
    @update:open="(value) => setOpen(value)"
  >
    <DialogContent
      :data-testid="`${testId}__panel`"
      class="max-md:items-start max-md:*:data-[state=closed]:-translate-y-full max-md:*:*:rounded-t-(--shape-flat) max-md:*:*:rounded-b-(--shape-card) md:items-start md:pt-[15dvh]"
    >
      <PanelHeader class="py-(--spacing-xs) sm:hidden">
        <DialogTitle
          :data-testid="`${testId}__title`"
          class="text-title-sm"
          >{{ t('command.title') }}</DialogTitle
        >
      </PanelHeader>
      <div
        class="flex flex-col"
        role="presentation"
      >
        <slot />
        <ListState
          v-show="!hideListStateNoMatch"
          size="medium"
          :heading-level="3"
          :loading="loading"
          :error="error"
          :more-rows="moreRows"
          :loading-more="loadingMore"
          :more-count="moreCount"
          empty-icon="az az-inbox"
          :empty-title="emptyTitle"
          :empty-description="emptyDescription"
          :no-match="noMatchText"
          :no-match-description="t('command.noMatchDescription')"
          :count="visibleCount"
          :filtered="ranking"
          :data-testid="`${testId}__list-state`"
          class="px-(--spacing-2xs) pb-(--spacing-xs) data-[type=load-more]:px-0 data-[type=load-more]:pb-0"
          @retry="(event: MouseEvent) => emit('retry', event)"
          @load-more="(event: MouseEvent) => emit('load-more', event)"
        >
          <template #no-match-actions>
            <CommandClearSearch />
          </template>
        </ListState>
      </div>
    </DialogContent>
  </Dialog>
</template>
