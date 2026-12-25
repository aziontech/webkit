<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import ListState from '@aziontech/ui/list-state'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensToken } from './account-personal-tokens.vue'

  /** One row of the tokens table. */
  export type PersonalTokensRow = PersonalTokensToken & { status: string; expires: string }

  export interface TokensTableProps {
    /** The table half of the collection. */
    tableProps: CollectionTableProps<PersonalTokensRow, TableColumn>
    /** The pagination half of the collection. */
    paginationProps: CollectionPaginationProps
    /** A request is in flight. */
    loading: boolean
    /** The status label and severity of a token. */
    statusOf: (token: PersonalTokensToken) => { label: string; severity: TagSeverity }
    /** Offers Revoke on a live row; false for a credential that can only be deleted. */
    revocable: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PersonalTokensCopy>
  }

  const props = withDefaults(defineProps<TokensTableProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    action: [value: DropdownMenuItemValue, row: PersonalTokensRow]
    clear: []
  }>()

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const ended = (row: PersonalTokensRow) => row.revoked || props.statusOf(row).severity === 'danger'

  const removalOf = (row: PersonalTokensRow): DropdownMenuItemValue =>
    props.revocable && !ended(row) ? 'revoke' : 'delete'

  const tokensTableEl = ref<TableExposed<PersonalTokensRow> | null>(null)

  defineExpose({
    exportCsv: () => tokensTableEl.value?.exportCsv({ filename: 'personal-tokens.csv' })
  })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        ref="tokensTableEl"
        v-bind="tableProps"
        :loading="loading"
        sortable
        :bordered="false"
        :aria-label="copy.tableAriaLabel"
        @row-remove="(_event, row) => emit('action', removalOf(row), row)"
      >
        <template #cell-name="{ row, value }">
          <div class="flex min-w-0 flex-col">
            <span class="truncate text-body-sm text-(--text-default)">{{ value }}</span>
            <div
              aria-hidden="true"
              data-slot="narrow-summary"
              class="mt-(--spacing-2xs) w-fit sm:hidden"
            >
              <TableCellStatus
                :label="row.status"
                :severity="statusOf(row).severity"
              />
            </div>
          </div>
        </template>
        <template #cell-description="{ value }">
          <span
            v-if="value"
            class="truncate text-body-sm text-(--text-muted)"
            >{{ value }}</span
          >
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >{{ copy.noDescription }}</span
          >
        </template>
        <template #cell-status="{ row }">
          <TableCellStatus
            :label="row.status"
            :severity="statusOf(row).severity"
          />
        </template>
        <template #cell-expires="{ row, value }">
          <span
            class="text-body-sm text-(--text-default) data-[ended]:text-(--text-muted)"
            :data-ended="ended(row) || null"
            >{{ value }}</span
          >
        </template>
        <template #cell-lastUsedAt="{ value }">
          <TableCellTime
            v-if="value"
            :value="value"
          />
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >{{ copy.neverUsed }}</span
          >
        </template>
        <template #cell-createdAt="{ row }">
          <TableCellTime
            :value="row.createdAt"
            :author="row.createdBy"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">{{ copy.actions }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => emit('action', value, row)"
          >
            <DropdownMenu.Group
              key="dropdown-menu.group-1"
              v-if="revocable && !ended(row)"
            >
              <DropdownMenu.Item
                value="revoke"
                :label="copy.revoke"
                severity="danger"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              key="dropdown-menu.group-2"
              v-else
            >
              <DropdownMenu.Item
                value="delete"
                :label="copy.delete"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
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
                @click="emit('clear')"
              />
            </template>
          </ListState>
        </template>
        <template #pagination>
          <DataTablePagination
            v-bind="paginationProps"
            manual
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
