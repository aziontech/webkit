<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import ListState from '@aziontech/ui/list-state'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref } from 'vue'

  import {
    displayName,
    roleLabel,
    roleSeverity,
    roleVariant,
    statusLabel,
    statusSeverity,
    teamsLabelOf
  } from './account-users.account-users-format'
  import { USERS_COPY, type UsersCopy } from './account-users.users-copy'
  import type { UsersTeam, UsersUser } from './account-users.vue'

  const props = withDefaults(
    defineProps<{
      tableProps: CollectionTableProps<UsersUser, TableColumn>
      paginationProps: CollectionPaginationProps
      loading: boolean
      /** A filter leaves no row, so the table says No matching users. */
      filtered: boolean
      teamOptions: UsersTeam[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<UsersCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'row-click': [event: MouseEvent | KeyboardEvent, user: UsersUser]
    'row-remove': [event: KeyboardEvent, user: UsersUser]
    action: [event: Event, value: DropdownMenuItemValue, user: UsersUser]
    teams: [user: UsersUser, selected: unknown[]]
    clear: []
  }>()

  const copy = computed<UsersCopy>(() => ({ ...USERS_COPY, ...props.labels }))

  const usersTableEl = ref<TableExposed<UsersUser> | null>(null)

  const drafts = reactive<Record<string, string[]>>({})
  const teamsOf = (row: UsersUser): string[] => drafts[row.id] ?? row.teams
  const sameTeams = (a: string[], b: string[]) =>
    a.length === b.length && a.every((team) => b.includes(team))

  const commitTeams = (row: UsersUser) => {
    const draft = drafts[row.id]
    delete drafts[row.id]
    if (draft && !sameTeams(draft, row.teams)) emit('teams', row, draft)
  }

  defineExpose({ exportCsv: () => usersTableEl.value?.exportCsv({ filename: 'users.csv' }) })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        ref="usersTableEl"
        v-bind="tableProps"
        :loading="loading"
        sortable
        :bordered="false"
        :aria-label="copy.tableAriaLabel"
        @row-click="(event, row) => emit('row-click', event, row)"
        @row-remove="(event, row) => emit('row-remove', event, row)"
      >
        <template #cell-name="{ row }">
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <Avatar
              :src="row.avatar"
              :alt="displayName(row)"
              :label="displayName(row)"
              size="small"
              variant="square"
            />
            <div class="flex min-w-0 flex-col">
              <span
                class="max-w-full self-start truncate text-body-sm text-(--text-default)"
                dir="auto"
                >{{ displayName(row) }}</span
              >
              <div
                aria-hidden="true"
                data-slot="narrow-summary"
                class="mt-(--spacing-2xs) flex flex-wrap items-center gap-(--spacing-xs) sm:hidden"
              >
                <Tag
                  :label="roleLabel(copy, row.role)"
                  :variant="roleVariant(row.role)"
                  :severity="roleSeverity(row.role)"
                  size="small"
                />
                <TableCellStatus
                  :label="statusLabel(copy, row.status)"
                  :severity="statusSeverity(row.status)"
                />
              </div>
            </div>
          </div>
        </template>
        <template #cell-email="{ value }">
          <span
            class="truncate"
            dir="ltr"
            >{{ value }}</span
          >
        </template>
        <template #cell-role="{ value }">
          <Tag
            :label="roleLabel(copy, value)"
            :variant="roleVariant(value)"
            :severity="roleSeverity(value)"
            size="small"
          />
        </template>
        <template #cell-teams="{ row }">
          <Tooltip
            :content="row.owner ? copy.ownerTeamsTooltip : ''"
            :disabled="!row.owner"
            class="w-full"
          >
            <MultiSelect
              :options="teamOptions"
              :model-value="teamsOf(row)"
              size="small"
              class="w-full"
              :placeholder="copy.noTeam"
              :disabled="row.owner || row.status === 'Inactive'"
              :display-value="() => teamsLabelOf(copy, teamOptions, teamsOf(row))"
              @update:model-value="(next) => (drafts[row.id] = next.map(String))"
              @update:open="(now) => now || commitTeams(row)"
            >
              <MultiSelect.Trigger :aria-label="copy.teamsOf(displayName(row))" />
              <MultiSelect.Content />
            </MultiSelect>
          </Tooltip>
        </template>
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="statusLabel(copy, value)"
            :severity="statusSeverity(value)"
          />
        </template>
        <template #cell-lastActive="{ row }">
          <TableCellTime
            v-if="row.lastActive"
            :value="row.lastActive"
          />
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >{{ copy.notSignedIn }}</span
          >
        </template>
        <template #header-actions>
          <span class="sr-only">{{ copy.actions }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="displayName(row)"
            @select="(event, value) => emit('action', event, value, row)"
          >
            <DropdownMenu.Group key="profile">
              <DropdownMenu.Item
                value="view"
                :label="copy.viewProfile"
              />
              <DropdownMenu.Item
                v-if="!row.owner"
                value="role"
                :label="copy.editRole"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              v-if="row.status === 'Invited'"
              key="invitation"
            >
              <DropdownMenu.Item
                value="resend"
                :label="copy.resendInvitation"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              v-if="!row.owner && row.status !== 'Invited'"
              key="access"
            >
              <DropdownMenu.Item
                v-if="row.status === 'Inactive'"
                key="reactivate"
                value="reactivate"
                :label="copy.reactivate"
              />
              <DropdownMenu.Item
                v-else
                key="deactivate"
                value="deactivate"
                :label="copy.deactivate"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              v-if="!row.owner"
              key="remove"
            >
              <DropdownMenu.Item
                value="remove"
                :label="row.status === 'Invited' ? copy.cancelInvitation : copy.removeFromAccount"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
        <template #empty>
          <ListState
            size="medium"
            :count="tableProps.data.length"
            :filtered="filtered"
            empty-icon="az az-users"
            :empty-title="copy.emptyTitle"
            :empty-description="copy.emptyDescription"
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
