<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'

  import type { AccountHierarchyResource } from '../blocks/account-hierarchy.vue'

  /** One row of the workspace picker: a group or a workspace, with its place in the tree. */
  export interface WorkspaceSwitchRow extends AccountHierarchyResource {
    /** Nesting depth under the organization. */
    depth: number
    /** The row holds workspaces. */
    hasChildren: boolean
    /** Its workspaces are shown. */
    expanded: boolean
    /** The full chain above the row, from the organization down. */
    location: string
  }

  export interface WorkspaceSwitchTableProps {
    /** The rows to list, in tree order. */
    rows: WorkspaceSwitchRow[]
    /** Id of the workspace the console works in. */
    currentId: string
  }

  defineProps<WorkspaceSwitchTableProps>()

  const emit = defineEmits<{
    toggle: [event: MouseEvent, row: WorkspaceSwitchRow]
    choose: [event: MouseEvent, row: WorkspaceSwitchRow]
  }>()

  const query = defineModel<string>('query', { required: true })

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, grow: 3 },
    { accessorKey: 'location', header: 'Path', grow: 2 },
    { accessorKey: 'type', header: 'Type', grow: 1 },
    { accessorKey: 'id', header: 'ID', minWidth: 160 }
  ]

  const typeLabel = { organization: 'Organization', group: 'Group', workspace: 'Workspace' }
  const typeIcon = {
    organization: 'az az-building',
    group: 'az az-users',
    workspace: 'az az-folder'
  }
</script>

<template>
  <Card
    :padded="false"
    class="min-h-[min(26rem,55dvh)]"
  >
    <template #default>
      <DataTable
        :data="rows"
        :columns="columns"
        row-key="id"
        :bordered="false"
        max-height="min(26rem, 55dvh)"
        aria-label="Organizations, groups and workspaces"
      >
        <template #cell-name="{ row }">
          <div
            :data-depth="row.depth"
            class="flex w-full min-w-0 items-center gap-(--spacing-2xs) ps-[calc(var(--spacing-lg)*var(--tree-depth))]"
            :style="{ '--tree-depth': row.depth }"
          >
            <IconButton
              v-if="row.hasChildren"
              :icon="row.expanded ? 'az az-chevron-down' : 'az az-chevron-right'"
              variant="ghost"
              size="small"
              :aria-label="row.expanded ? `Collapse ${row.name}` : `Expand ${row.name}`"
              :aria-expanded="row.expanded"
              :disabled="Boolean(query.trim())"
              @click="(event: MouseEvent) => emit('toggle', event, row)"
            />
            <span
              v-else
              class="size-7 shrink-0"
              aria-hidden="true"
            />
            <TableCellLink
              v-if="row.type === 'workspace'"
              :label="row.name"
              icon="az az-folder"
              clickable
              :active="row.id === currentId"
              class="min-w-0 max-w-fit"
              @click="(event: MouseEvent) => emit('choose', event, row)"
            />
            <span
              v-else
              class="flex min-w-0 items-center gap-(--spacing-xs) text-label-md text-(--text-default)"
            >
              <Avatar
                v-if="row.type === 'organization'"
                :label="row.name"
                :colors="row.colors"
                pattern="marble"
                size="small"
                variant="square"
              />
              <i
                v-else
                class="az az-users shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate">{{ row.name }}</span>
            </span>
            <Tag
              v-if="row.id === currentId"
              label="Current"
              severity="success"
              size="small"
              class="shrink-0"
            />
          </div>
        </template>
        <template #cell-type="{ row }">
          <Tag
            :label="typeLabel[row.type]"
            :icon="typeIcon[row.type]"
            severity="neutral"
            size="medium"
          />
        </template>
        <template #cell-location="{ value }">
          <span class="truncate text-body-sm text-(--text-muted)">{{ value || '—' }}</span>
        </template>
        <template #cell-id="{ value }">
          <TableCellId
            :value="value"
            resource="workspace"
          />
        </template>
        <template #empty>
          <EmptyState
            key="empty-state-1"
            v-if="query.trim()"
            size="small"
            icon="az az-search"
            title="No workspaces match your search"
            :description="`Nothing in this organization matches “${query}”.`"
          >
            <template #actions>
              <Button
                label="Clear search"
                variant="outline"
                size="small"
                @click="query = ''"
              />
            </template>
          </EmptyState>
          <EmptyState
            key="empty-state-2"
            v-else
            size="small"
            icon="az az-folder"
            title="No workspaces yet"
            description="Create a workspace in a group to start building in it."
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
