<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item-root'
  import ListState from '@aziontech/ui/list-state'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import { SIDEBAR_FRAME_CLASS } from './view-query-editor.sidebar-frame'
  import type { QueryEditorTable } from './view-query-editor.types'

  export interface TablesSidebarProps {
    /** The tables of the database. */
    tables: QueryEditorTable[]
    /** The table the pane shows. */
    selected: QueryEditorTable | null
    /** The tables are loading: skeleton lines hold the panel. */
    loading?: boolean
    /** The tables cannot be listed: the panel says so, the search turns off and Create table leaves. */
    unavailable?: boolean
    /** The tables failed to load: the panel says they are not available, never that none exist. */
    failed?: boolean
    /** The table search the panel opens with. */
    defaultSearch?: string
    /** Why creating a table is unavailable; set, Create table stays focusable, disabled, with this text as its reason. */
    createTableDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<TablesSidebarProps>(), {
    loading: false,
    unavailable: false,
    failed: false,
    defaultSearch: '',
    createTableDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [id: string]
    'table-action': [event: Event, value: unknown, table: QueryEditorTable]
    'refresh-tables': [event: MouseEvent]
    'create-table': [event: MouseEvent]
  }>()

  /** The panel width, in pixels. */
  const width = defineModel<number>('width', { required: true })

  /** Whether the panel is open. */
  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const tableSearch = ref(props.defaultSearch)
  const filteredTables = computed(() => {
    const term = tableSearch.value.trim().toLowerCase()
    if (!term) return props.tables
    return props.tables.filter((table) => table.name.toLowerCase().includes(term))
  })
</script>

<template>
  <div :class="SIDEBAR_FRAME_CLASS">
    <Sidebar
      v-model:width="width"
      v-model:open="open"
      resizable
      collapsible
      :aria-label="copy.tablesAriaLabel"
      :collapse-aria-label="copy.tablesCollapseAriaLabel"
      :expand-aria-label="copy.tablesExpandAriaLabel"
      :resize-aria-label="copy.tablesResizeAriaLabel"
    >
      <template #header>
        <div class="flex flex-col gap-(--spacing-sm) px-(--spacing-xs)">
          <div class="flex items-center justify-between gap-(--spacing-xs)">
            <span class="text-heading-2xs text-(--text-default)">{{ copy.tablesTitle }}</span>
            <div class="flex items-center gap-(--spacing-2xs)">
              <Tooltip :content="copy.refreshTables">
                <IconButton
                  icon="az az-refresh"
                  variant="outline"
                  size="small"
                  :aria-label="copy.refreshTables"
                  @click="(event: MouseEvent) => emit('refresh-tables', event)"
                />
              </Tooltip>
              <Tooltip
                v-if="!unavailable"
                :content="createTableDisabledReason || copy.createTable"
              >
                <IconButton
                  icon="az az-plus"
                  variant="outline"
                  size="small"
                  :aria-label="copy.createTable"
                  :disabled="Boolean(createTableDisabledReason)"
                  :disabled-reason="createTableDisabledReason"
                  @click="(event: MouseEvent) => emit('create-table', event)"
                />
              </Tooltip>
            </div>
          </div>
          <Input
            v-model="tableSearch"
            size="medium"
            class="w-full"
            :placeholder="copy.searchTablesPlaceholder"
            :aria-label="copy.searchTablesAriaLabel"
            :disabled="unavailable"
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
        <p
          v-if="(unavailable || failed) && !loading"
          class="px-(--spacing-xs) py-(--spacing-sm) text-body-sm text-(--text-muted)"
        >
          {{ copy.tablesUnavailableTitle }}
        </p>
        <ListState
          v-else-if="loading || !filteredTables.length"
          size="medium"
          :loading="loading"
          :loading-label="copy.loadingTables"
          :count="filteredTables.length"
          :filtered="tables.length > 0 && tableSearch.trim() !== ''"
          :empty-title="copy.noTablesCreated"
          :no-match="copy.noTablesMatch(tableSearch)"
        >
          <template #loading>
            <div
              class="flex flex-col gap-(--spacing-xs) px-(--spacing-xs) py-(--spacing-sm)"
              aria-busy="true"
            >
              <Skeleton
                v-for="line in 4"
                :key="line"
                height="1.5rem"
              />
            </div>
          </template>
          <template #empty>
            <p class="px-(--spacing-xs) py-(--spacing-sm) text-body-sm text-(--text-muted)">
              {{ copy.noTablesCreated }}
            </p>
          </template>
          <template #no-match-actions>
            <Button
              :label="copy.clearSearch"
              variant="secondary"
              size="small"
              @click="tableSearch = ''"
            />
          </template>
        </ListState>
        <div
          v-else
          class="flex flex-col gap-(--spacing-2xs)"
        >
          <div
            v-for="table in filteredTables"
            :key="table.id"
            class="group flex items-center gap-(--spacing-2xs)"
          >
            <Item
              clickable
              variant="option"
              :aria-pressed="selected?.id === table.id"
              class="min-w-0 flex-1"
              @click="emit('select', table.id)"
            >
              <span class="flex min-w-0 flex-1 items-center gap-(--spacing-xs)">
                <i
                  class="az az-table shrink-0 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="min-w-0 truncate text-label-sm">{{ table.name }}</span>
              </span>
            </Item>
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(event, value) => emit('table-action', event, value, table)"
            >
              <DropdownMenu.Trigger>
                <Tooltip :content="copy.actionsFor(table.name)">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="small"
                    :aria-label="copy.actionsFor(table.name)"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="delete"
                  :label="copy.deleteTable"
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
