<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item-root'
  import ListState from '@aziontech/ui/list-state'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import { SIDEBAR_FRAME_CLASS } from './view-query-editor.sidebar-frame'
  import type { QueryEditorHistoryEntry } from './view-query-editor.types'

  export interface HistorySidebarProps {
    /** Past queries, newest first. */
    history: QueryEditorHistoryEntry[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<HistorySidebarProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    load: [item: QueryEditorHistoryEntry]
    'history-action': [event: Event, value: unknown, item: QueryEditorHistoryEntry]
  }>()

  /** The panel width, in pixels. */
  const width = defineModel<number>('width', { required: true })

  /** Whether the panel is open. */
  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const historySearch = ref('')
  const filteredHistory = computed(() => {
    const term = historySearch.value.trim().toLowerCase()
    if (!term) return props.history
    return props.history.filter((item) => item.sql.toLowerCase().includes(term))
  })
  const oneLine = (sql: string) => sql.replace(/\s+/g, ' ').trim()
</script>

<template>
  <div :class="SIDEBAR_FRAME_CLASS">
    <Sidebar
      v-model:width="width"
      v-model:open="open"
      resizable
      collapsible
      :aria-label="copy.historyAriaLabel"
      :collapse-aria-label="copy.historyCollapseAriaLabel"
      :expand-aria-label="copy.historyExpandAriaLabel"
      :resize-aria-label="copy.historyResizeAriaLabel"
    >
      <template #header>
        <div class="flex flex-col gap-(--spacing-sm) px-(--spacing-xs)">
          <span class="text-heading-2xs text-(--text-default)">{{ copy.historyTitle }}</span>
          <Input
            v-model="historySearch"
            size="medium"
            class="w-full"
            :placeholder="copy.searchQueriesPlaceholder"
            :aria-label="copy.searchQueriesAriaLabel"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </div>
      </template>
      <div>
        <ListState
          v-if="!filteredHistory.length"
          size="medium"
          :count="filteredHistory.length"
          :filtered="history.length > 0 && historySearch.trim() !== ''"
          :empty-title="copy.noQueries"
          :no-match="copy.noQueriesMatch(historySearch.trim())"
        >
          <template #empty>
            <p class="px-(--spacing-xs) py-(--spacing-sm) text-body-sm text-(--text-muted)">
              {{ copy.noQueries }}
            </p>
          </template>
          <template #no-match-actions>
            <Button
              :label="copy.clearSearch"
              variant="secondary"
              size="small"
              @click="historySearch = ''"
            />
          </template>
        </ListState>
        <div
          v-else
          class="flex flex-col gap-(--spacing-2xs)"
        >
          <div
            v-for="item in filteredHistory"
            :key="item.id"
            class="flex items-center gap-(--spacing-2xs)"
          >
            <Item
              clickable
              variant="option"
              class="min-w-0 flex-1"
              :title="oneLine(item.sql)"
              @click="emit('load', item)"
            >
              <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
                <span
                  dir="ltr"
                  class="min-w-0 truncate text-body-code-sm"
                  >{{ oneLine(item.sql) }}</span
                >
              </span>
            </Item>
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(event, value) => emit('history-action', event, value, item)"
            >
              <DropdownMenu.Trigger>
                <Tooltip :content="copy.actionsFor(oneLine(item.sql))">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="small"
                    :aria-label="copy.actionsFor(oneLine(item.sql))"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="run"
                  :label="copy.runQuery"
                >
                  <template #leading
                    ><i
                      class="az az-play"
                      aria-hidden="true"
                  /></template>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  value="delete"
                  :label="copy.deleteQuery"
                  severity="danger"
                >
                  <template #leading
                    ><i
                      class="az az-trash"
                      aria-hidden="true"
                  /></template>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </Sidebar>
  </div>
</template>
