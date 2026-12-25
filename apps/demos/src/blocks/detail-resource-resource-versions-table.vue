<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import ListState from '@aziontech/ui/list-state'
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

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import {
    type ResourceVersionRow,
    resourceVersions as sampleVersions,
    resourceVersionStates as sampleStates
  } from './detail-resource.sample'
  import ResourceVersionsControls from './detail-resource-resource-versions-controls.vue'

  /** How a version state reads as a status. */
  export interface ResourceVersionState {
    /** Status label, also the Status filter value. */
    label: string
    /** Status severity. */
    severity?: TagSeverity
    /** Tag variant, kept for callers that style a state as a tag. */
    variant?: TagVariant
  }

  export interface ResourceVersionsTableProps {
    /** The versions, newest first; left out, the sample versions render, except while loading. */
    versions?: ResourceVersionRow[]
    /** The status of each state key; left out, Deployed, Ready and Archived. */
    states?: Record<string, ResourceVersionState>
    /** Id of the latest version, marked Latest; left out, the first row. */
    latestId?: string
    /** State keys a version can be deployed from. */
    deployableStates?: string[]
    /** The list is reloading: the table shows its loading rows. The parent sets it while a refresh runs. */
    loading?: boolean
    /** Name of the Download CSV file. */
    exportName?: string
    /** The link of a version's page, for its name and Open configuration; left out, both emit `open` when `openable`, otherwise the name is text and the menu holds Deploy alone. */
    versionHref?: (version: ResourceVersionRow) => string
    /** With no `versionHref`, the name and Open configuration emit `open`. */
    openable?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceVersionsTableProps>(), {
    versions: undefined,
    states: undefined,
    latestId: undefined,
    deployableStates: () => ['ready', 'active'],
    loading: false,
    exportName: 'versions.csv',
    versionHref: undefined,
    openable: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Refresh was pressed; the parent reloads the versions and sets loading. */
    refresh: [event: MouseEvent]
    /** The name or Open configuration was activated, with `openable` and no `versionHref`. */
    open: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
    /** Deploy was picked on a row a version can be deployed from. */
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.version,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'description', header: copy.value.description, grow: 2 },
    { accessorKey: 'state', header: copy.value.status, sortable: true, minWidth: 104 },
    { accessorKey: 'createdAt', header: copy.value.created, sortable: true, minWidth: 80 },
    { id: 'actions', type: 'action', hideable: false }
  ])
  const hideableColumns = computed(() =>
    columns.value.flatMap((column) =>
      column.hideable !== false && column.accessorKey
        ? [{ value: column.accessorKey, label: String(column.header) }]
        : []
    )
  )

  const versions = computed(() => props.versions ?? (props.loading ? [] : sampleVersions))
  const versionStates = computed(() => props.states ?? sampleStates)
  const stateOptions = computed(() =>
    Object.entries(versionStates.value).map(([value, state]) => ({ value, label: state.label }))
  )
  const latestId = computed(() => props.latestId ?? versions.value[0]?.id)
  const stateOf = (key: string): ResourceVersionState => versionStates.value[key] ?? { label: key }

  const emptyQuery = (): PropertyFilterQuery => ({ tokens: [], operation: 'and' })
  const query = ref<PropertyFilterQuery>(emptyQuery())
  const filtered = computed<boolean>(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.version },
    { key: 'description', label: copy.value.description },
    { key: 'state', label: copy.value.status, options: stateOptions.value },
    { key: 'createdAt', label: copy.value.created, type: 'date' }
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
        columns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingVersions.value.length === 0)

  const rowAction = (
    event: MouseEvent | KeyboardEvent,
    value: string | number,
    row: ResourceVersionRow
  ) => {
    if (value === 'deploy') emit('deploy', event, row)
    else if (!props.versionHref) emit('open', event, row)
  }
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
      :labels="labels"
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
                v-if="versionHref || !openable"
                :label="value"
                :href="versionHref?.(row)"
              />
              <Button
                v-else
                variant="link"
                size="small"
                :label="value"
                class="min-w-0"
                @click="(event: MouseEvent) => emit('open', event, row)"
              />
              <Tag
                v-if="row.id === latestId"
                :label="copy.latest"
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
                <Tooltip :content="copy.versionActions">
                  <IconButton
                    icon="az az-ellipsis"
                    variant="outline"
                    size="small"
                    :aria-label="copy.versionActions"
                  />
                </Tooltip>
              </DropdownMenu.Trigger>
              <DropdownMenu.Group>
                <DropdownMenu.Item
                  v-if="versionHref || openable"
                  value="open"
                  :label="copy.openConfiguration"
                  :href="versionHref?.(row)"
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
                  :label="copy.deploy"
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
          <template #empty>
            <ListState
              v-if="filtered"
              key="no-match"
              size="medium"
              :count="0"
              filtered
              :no-match="copy.noMatchingVersions"
              :no-match-description="copy.nothingMatchesFilters"
            >
              <template #no-match-actions>
                <Button
                  :label="copy.clearFilters"
                  variant="secondary"
                  size="small"
                  @click="query = emptyQuery()"
                />
              </template>
            </ListState>
            <DataTableEmpty
              v-else
              key="empty"
              :empty-title="copy.noVersionsTitle"
              :empty-description="copy.noResourceVersionsDescription"
            />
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
