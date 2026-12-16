<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ListState from '@aziontech/ui/list-state'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { ACTIVITY_HISTORY_COPY, type ActivityHistoryCopy } from './account-activity-history.activity-history-copy'
  import type {
    ActivityHistoryCategory,
    ActivityHistoryEvent
  } from './account-activity-history.vue'

  export interface ActivityTableProps {
    /** The table bindings from the collection. */
    tableProps: CollectionTableProps<ActivityHistoryEvent, TableColumn>
    /** The pagination bindings from the collection. */
    paginationProps: CollectionPaginationProps
    /** A request is in flight; the table shows its loading rows. */
    loading: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ActivityHistoryCopy>
  }

  const props = withDefaults(defineProps<ActivityTableProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()

  const copy = computed<ActivityHistoryCopy>(() => ({ ...ACTIVITY_HISTORY_COPY, ...props.labels }))

  const categoryIcons: Record<ActivityHistoryCategory, string> = {
    'Sign-in': 'az az-log-in',
    Security: 'az az-shield',
    Deploy: 'az az-cloud-upload',
    Users: 'az az-users',
    Billing: 'az az-credit-card'
  }

  const activityTableEl = ref<TableExposed<ActivityHistoryEvent> | null>(null)

  defineExpose({
    /** Downloads the matching events as a CSV file. */
    exportCsv: () => activityTableEl.value?.exportCsv({ filename: 'activity-history.csv' })
  })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        ref="activityTableEl"
        v-bind="tableProps"
        :loading="loading"
        sortable
        :bordered="false"
        :aria-label="copy.tableAriaLabel"
      >
        <template #cell-category="{ value }">
          <TableCellCategory
            :label="value"
            :icon="categoryIcons[value as ActivityHistoryCategory] ?? 'az az-tag'"
          />
        </template>
        <template #cell-event="{ row, value }">
          <div class="flex min-w-0 flex-col">
            <span
              class="line-clamp-2 max-w-full self-start whitespace-normal break-words sm:truncate"
              dir="auto"
              >{{ value }}</span
            >
            <div
              aria-hidden="true"
              data-slot="narrow-summary"
              class="mt-(--spacing-2xs) flex min-w-0 flex-col gap-(--spacing-2xs) sm:hidden"
            >
              <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                <Tag
                  :label="row.category"
                  :icon="categoryIcons[row.category] ?? 'az az-tag'"
                  severity="neutral"
                  size="small"
                />
                <span
                  class="min-w-0 truncate text-body-xs text-(--text-muted)"
                  dir="auto"
                  >{{ row.user }}</span
                >
              </div>
              <TableCellTime :value="row.at" />
            </div>
          </div>
        </template>
        <template #cell-user="{ value }">
          <span
            class="truncate"
            dir="auto"
            >{{ value }}</span
          >
        </template>
        <template #cell-ip="{ value }">
          <div class="flex w-full min-w-0 items-center gap-(--spacing-xs)">
            <span
              class="min-w-0 flex-1 truncate tabular-nums"
              dir="ltr"
              >{{ value }}</span
            >
            <CopyButton
              variant="outline"
              :value="value"
              :aria-label="copy.copyIp"
              size="small"
            />
          </div>
        </template>
        <template #cell-at="{ value }">
          <TableCellTime :value="value" />
        </template>
        <template #empty>
          <ListState
            size="medium"
            :count="tableProps.data.length"
            filtered
            :no-match="copy.noMatchTitle"
            :no-match-description="copy.noMatchDescription"
          >
            <template #no-match-actions>
              <Button
                :label="copy.clearFilters"
                variant="secondary"
                size="small"
                @click="emit('clear', $event)"
              />
            </template>
          </ListState>
        </template>
        <template
          v-if="paginationProps.total > 0"
          #pagination
        >
          <DataTablePagination
            v-bind="paginationProps"
            manual
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
