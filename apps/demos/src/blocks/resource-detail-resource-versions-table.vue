<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import {
    type ResourceVersionRow,
    resourceVersions as sampleVersions,
    resourceVersionStates as sampleStates
  } from './resource-detail.sample'
  import ResourceVersionsControls from './resource-detail-resource-versions-controls.vue'

  /** How a version state reads as a tag. */
  export interface ResourceVersionState {
    /** Tag label, also the Status filter value. */
    label: string
    /** Tag severity. */
    severity?: TagSeverity
    /** Tag variant. */
    variant?: TagVariant
  }

  export interface ResourceVersionsTableProps {
    /** The versions, newest first; left out, the sample versions render. */
    versions?: ResourceVersionRow[]
    /** The tag of each state key; left out, Deployed, Ready and Archived. */
    states?: Record<string, ResourceVersionState>
    /** Id of the latest version, marked Latest; left out, the first row. */
    latestId?: string
    /** State keys a version can be deployed from. */
    deployableStates?: string[]
    /** The list is reloading: the table shows its loading rows. */
    loading?: boolean
    /** Name of the Download CSV file. */
    exportName?: string
    /** The link of a version's page; left out, the name is a button when `openable`, otherwise text. */
    versionHref?: (version: ResourceVersionRow) => string
    /** With no `versionHref`, the name is a button that emits `open`, drawn like every other name in the table. */
    openable?: boolean
  }

  const props = withDefaults(defineProps<ResourceVersionsTableProps>(), {
    versions: undefined,
    states: undefined,
    latestId: undefined,
    deployableStates: () => ['ready', 'active'],
    loading: false,
    exportName: 'versions.csv',
    versionHref: undefined,
    openable: false
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    open: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
  }>()

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Version', sortable: true, principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2 },
    { accessorKey: 'state', header: 'Status', sortable: true, minWidth: 104 },
    { accessorKey: 'createdAt', header: 'Created', sortable: true, minWidth: 80 },
    { id: 'actions', type: 'action', hideable: false }
  ]
  const hideableColumns = columns
    .filter((column) => column.hideable !== false && column.accessorKey)
    .map((column) => ({ value: column.accessorKey!, label: String(column.header) }))

  const versions = computed(() => props.versions ?? sampleVersions)
  const versionStates = computed(() => props.states ?? sampleStates)
  const stateOptions = computed(() =>
    Object.entries(versionStates.value).map(([value, state]) => ({ value, label: state.label }))
  )
  const latestId = computed(() => props.latestId ?? versions.value[0]?.id)
  const stateOf = (key: string): ResourceVersionState => versionStates.value[key] ?? { label: key }

  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Version' },
    { key: 'description', label: 'Description' },
    { key: 'state', label: 'Status', options: stateOptions.value },
    { key: 'createdAt', label: 'Created', type: 'date' }
  ])
  const page = ref(1)
  const tableEl = ref<TableExposed | null>(null)
  const columnVisibility = ref<Record<string, boolean>>({})
  const hidden = computed({
    get: () =>
      Object.entries(columnVisibility.value).flatMap(([key, shown]) => (shown ? [] : [key])),
    set: (keys: string[]) => {
      columnVisibility.value = Object.fromEntries(keys.map((key) => [key, false]))
    }
  })

  const matchingVersions = computed(() =>
    versions.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        columns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingVersions.value.length === 0)

  const rowAction = (
    event: MouseEvent | KeyboardEvent,
    value: string | number,
    row: ResourceVersionRow
  ) => (value === 'deploy' ? emit('deploy', event, row) : emit('open', event, row))
</script>

<template>
  <section
    :data-empty="empty || undefined"
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
  >
    <ResourceVersionsControls
      v-model:query="query"
      v-model:hidden="hidden"
      :properties="properties"
      :columns="hideableColumns"
      :loading="loading"
      :can-export="!!tableEl"
      @refresh="(event) => emit('refresh', event)"
      @export="tableEl?.exportCsv({ filename: exportName })"
    />

    <Card
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <DataTable
          ref="tableEl"
          v-model:column-visibility="columnVisibility"
          :data="matchingVersions"
          :columns="columns"
          row-key="id"
          sortable
          :bordered="false"
          :loading="loading"
        >
          <template #cell-name="{ value, row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="value"
                :href="versionHref?.(row)"
                :clickable="openable"
                @click="(event: MouseEvent) => emit('open', event, row)"
              />
              <Tag
                v-if="row.id === latestId"
                label="Latest"
                severity="info"
                size="small"
                icon="az az-circle-arrow-up"
                class="shrink-0"
              />
            </div>
          </template>

          <template #cell-description="{ value }">
            <span class="truncate text-body-sm text-(--text-muted)">{{ value }}</span>
          </template>

          <template #cell-state="{ value }">
            <StatusIndicator
              :label="stateOf(value).label"
              :severity="stateOf(value).severity"
              :loading="value === 'building' || value === 'deploying'"
            />
          </template>

          <template #cell-createdAt="{ row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Tooltip :content="row.author">
                <Avatar
                  :src="row.authorAvatar"
                  :alt="row.author"
                  :label="row.author"
                  size="small"
                  variant="square"
                />
              </Tooltip>
              <span class="truncate text-body-sm text-(--text-muted)">{{
                ago(row.createdAt)
              }}</span>
            </div>
          </template>

          <template #cell-actions="{ row }">
            <DropdownMenu
              side="bottom"
              align="end"
              @select="(event, value) => rowAction(event, value, row)"
            >
              <DropdownMenu.Trigger>
                <Tooltip content="Version actions">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="small"
                    aria-label="Version actions"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  value="open"
                  label="Open configuration"
                >
                  <template #leading>
                    <i
                      class="az az-eye"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  value="deploy"
                  label="Deploy"
                  :disabled="!deployableStates.includes(row.state)"
                >
                  <template #leading>
                    <i
                      class="az az-cloud-upload"
                      aria-hidden="true"
                    />
                  </template>
                </DropdownMenu.Item>
              </DropdownMenu.Group>
            </DropdownMenu>
          </template>
          <template #pagination>
            <DataTablePagination
              v-model:page="page"
              :page-size="10"
            />
          </template>
        </DataTable>
      </template>
    </Card>
  </section>
</template>
