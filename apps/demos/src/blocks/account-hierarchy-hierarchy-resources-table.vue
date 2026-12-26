<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import TableFooter from '@aziontech/ui/table-footer'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './account-hierarchy.hierarchy-copy'
  import {
    type ResourceNode,
    statusLabel,
    statusSeverity,
    typeLabel,
    types
  } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'
  import HierarchyResourceMark from './account-hierarchy-hierarchy-resource-mark.vue'

  export interface HierarchyResourcesTableProps {
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** A request is in flight. */
    loading: boolean
    /** The id of the heading that names the table. */
    labelledby: string
    /** The inspector sits beside the table: ID, Last accessed and Labels move into it. */
    compact: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyResourcesTableProps>(), {
    labels: () => ({})
  })

  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
  }>()

  const onRowAction = (value: DropdownMenuItemValue, row: AccountHierarchyResource) =>
    emit('row-action', value, row)

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.columnName, principal: true, grow: 3 },
    { accessorKey: 'id', header: copy.value.columnId, minWidth: 128, narrow: false },
    { accessorKey: 'type', header: copy.value.columnType, minWidth: 136 },
    { accessorKey: 'lastAccessed', header: copy.value.columnLastAccessed, minWidth: 120 },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 112 },
    { accessorKey: 'charges', header: copy.value.columnCharges, align: 'end', minWidth: 112 },
    { accessorKey: 'labels', header: copy.value.columnLabels, minWidth: 120 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const COMPACT_HIDDEN: Record<string, boolean> = { id: false, lastAccessed: false, labels: false }
  const ALL_SHOWN: Record<string, boolean> = {}
  const columnVisibility = computed(() => (props.compact ? COMPACT_HIDDEN : ALL_SHOWN))

  const { formatNumber } = useLocale()

  const countNodes = (nodes: ResourceNode[]): number =>
    nodes.reduce((sum, node) => sum + 1 + countNodes(node.children ?? []), 0)
  const resourceCount = computed(() => countNodes(props.visibleTree))

  const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        v-model:open-keys="tableExpanded"
        v-model:selected-keys="selectedKeys"
        :data="visibleTree"
        :columns="columns"
        :get-sub-rows="(row) => row.children"
        :loading="loading"
        row-key="id"
        selectable
        :bordered="false"
        :aria-labelledby="labelledby"
        :column-visibility="columnVisibility"
        @row-click="(event, row) => emit('row-click', event, row)"
        @row-remove="(_event, row) => onRowAction('delete', row)"
      >
        <template #cell-name="{ row }">
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <HierarchyResourceMark :resource="row" />
            <span
              class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs)"
            >
              <span class="flex min-w-0 max-w-full flex-col">
                <span class="truncate text-label-md text-(--text-default)">{{ row.name }}</span>
                <span
                  aria-hidden="true"
                  data-slot="narrow-summary"
                  class="truncate text-body-xs text-(--text-muted) sm:hidden"
                  dir="ltr"
                  >{{ row.id }}</span
                >
              </span>
              <Tag
                v-if="row.id === currentId"
                :label="copy.current"
                severity="neutral"
                size="small"
                class="shrink-0"
              />
            </span>
          </span>
        </template>
        <template #cell-id="{ row, value }">
          <TableCellId
            v-if="row.type === 'workspace'"
            :value="value"
            resource="workspace"
          />
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >{{ value }}</span
          >
        </template>
        <template #cell-type="{ value }">
          <TableCellCategory
            :label="typeLabel(copy, value)"
            :icon="types[value].icon"
          />
        </template>
        <template #cell-lastAccessed="{ value }">
          <TableCellTime :value="value" />
        </template>
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="statusLabel(copy, value)"
            :severity="statusSeverity(value)"
          />
        </template>
        <template #cell-charges="{ value }">
          <span
            class="tabular-nums text-(--text-default) data-[empty]:text-(--text-muted)"
            :data-empty="!value || null"
            ><bdi>{{ value ? money(value) : copy.noValue }}</bdi></span
          >
        </template>
        <template #header-charges>
          <span class="inline-flex items-center gap-(--spacing-2xs)">
            {{ copy.columnCharges }}
            <Hint
              :content="copy.chargesHint"
              :aria-label="copy.chargesHintLabel"
            />
          </span>
        </template>
        <template #cell-labels="{ value }">
          <TableCellTags
            :items="value ?? []"
            icon="az az-tag"
            :noun="{ one: copy.labelNounOne, other: copy.labelNounOther }"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">{{ copy.actions }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => onRowAction(value, row)"
          >
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="details"
                :label="copy.viewDetails"
              />
              <DropdownMenu.Item
                value="move"
                :label="copy.move"
              />
              <DropdownMenu.Item
                value="labels"
                :label="copy.editLabels"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="delete"
                :label="copy.delete"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
        <template #footer>
          <TableFooter v-if="!loading">
            <p class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)">
              <bdi>{{ copy.resourcesCount(resourceCount) }}</bdi>
            </p>
          </TableFooter>
        </template>
      </DataTable>
    </template>
  </Card>
</template>
