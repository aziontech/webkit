<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import IconButton from '@aziontech/ui/icon-button'
  import ListState from '@aziontech/ui/list-state'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag, { type TagSeverity, type TagVariant } from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from '../console-copy'
  import type { ShellConsoleSwitchAccount } from '../console-types'

  /** One row of the account tree, with its depth and its level's look. */
  export interface ShellConsoleAccountRow extends ShellConsoleSwitchAccount {
    /** Nesting depth in the tree. */
    depth: number
    /** The account has child accounts. */
    hasChildren: boolean
    /** Its children are shown. */
    expanded: boolean
    /** The level's name. */
    typeLabel: string
    /** Icon class of the level. */
    typeIcon: string
    /** Tag severity of the level. */
    typeSeverity?: TagSeverity
    /** Tag variant of the level. */
    typeVariant?: TagVariant
  }

  const props = withDefaults(
    defineProps<{
      rows: ShellConsoleAccountRow[]
      loading: boolean
      currentId: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    toggle: [event: MouseEvent, row: ShellConsoleAccountRow]
    choose: [event: MouseEvent, row: ShellConsoleAccountRow]
  }>()

  const accountQuery = defineModel<string>('query', { required: true })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const accountColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.columnName, principal: true, grow: 3 },
    { accessorKey: 'typeLabel', header: copy.value.columnType, minWidth: 140 },
    { accessorKey: 'id', header: copy.value.columnId, minWidth: 120 },
    { accessorKey: 'clientId', header: copy.value.columnClientId, minWidth: 120 }
  ])
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        :data="rows"
        :columns="accountColumns"
        row-key="id"
        :bordered="false"
        :loading="loading"
        :aria-label="copy.accounts"
      >
        <template #cell-name="{ row }">
          <div
            :data-depth="row.depth"
            class="flex w-full min-w-0 items-center gap-(--spacing-2xs) data-[depth=1]:ps-(--spacing-lg) data-[depth=2]:ps-(--spacing-2xl)"
          >
            <IconButton
              v-if="row.hasChildren"
              :icon="row.expanded ? 'az az-chevron-down' : 'az az-chevron-right'"
              variant="ghost"
              size="small"
              :aria-label="
                row.expanded ? copy.collapseAccount(row.name) : copy.expandAccount(row.name)
              "
              :aria-expanded="row.expanded"
              :disabled="Boolean(accountQuery.trim())"
              @click="(event: MouseEvent) => emit('toggle', event, row)"
            />
            <span
              v-else
              class="size-7 shrink-0"
              aria-hidden="true"
            />
            <TableCellLink
              :label="row.name"
              :icon="row.typeIcon"
              clickable
              :active="row.id === currentId"
              class="min-w-0 max-w-fit"
              @click="(event: MouseEvent) => emit('choose', event, row)"
            />
            <Tag
              v-if="row.id === currentId"
              :label="copy.currentTag"
              severity="success"
              size="small"
            />
          </div>
        </template>
        <template #cell-typeLabel="{ row }">
          <Tag
            :label="row.typeLabel"
            :icon="row.typeIcon"
            :variant="row.typeVariant"
            :severity="row.typeSeverity"
            size="medium"
          />
        </template>
        <template #cell-id="{ value }">
          <TableCellId
            :value="value"
            resource="account"
          />
        </template>
        <template #cell-clientId="{ value }">
          <TableCellId
            :value="value"
            resource="client"
          />
        </template>
        <template #empty>
          <ListState
            size="medium"
            :count="rows.length"
            :filtered="accountQuery.trim() !== ''"
            :empty-title="copy.emptyAccountsTitle"
            :empty-description="copy.emptyAccountsDescription"
            :no-match="copy.noAccountsTitle"
            :no-match-description="copy.noAccountsDescription(accountQuery)"
          >
            <template #no-match-actions>
              <Button
                :label="copy.clearSearch"
                variant="secondary"
                size="small"
                @click="accountQuery = ''"
              />
            </template>
          </ListState>
        </template>
        <template #pagination>
          <DataTablePagination :page-size="10" />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
