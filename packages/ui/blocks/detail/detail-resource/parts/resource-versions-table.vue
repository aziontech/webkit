<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, getCurrentInstance, ref } from 'vue'

  import {
    type ResourceVersionRow,
    resourceVersions as sampleVersions,
    resourceVersionStates as sampleStates
  } from '../sample'
  import ResourceVersionsControls from './resource-versions-controls.vue'

  /** How a version state reads as a tag. */
  export interface ResourceVersionState {
    /** Tag label, also the Filter row. */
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
    /** The link of a version's page; left out, the name is a button when `open` is listened to, otherwise text. */
    versionHref?: (version: ResourceVersionRow) => string
  }

  const props = withDefaults(defineProps<ResourceVersionsTableProps>(), {
    versions: undefined,
    states: undefined,
    latestId: undefined,
    deployableStates: () => ['ready', 'active'],
    loading: false,
    exportName: 'versions.csv',
    versionHref: undefined
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    open: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
  }>()

  const instance = getCurrentInstance()
  const listensToOpen = () => Boolean(instance?.vnode.props?.onOpen)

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

  const search = ref('')
  const shownStates = ref<string[]>([])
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
    versions.value.filter(
      (row) =>
        (!shownStates.value.length || shownStates.value.includes(row.state)) &&
        matchesText(
          row,
          search.value,
          columns.flatMap((column) => column.accessorKey ?? [])
        )
    )
  )
  const rowAction = (
    event: MouseEvent | KeyboardEvent,
    value: string | number,
    row: ResourceVersionRow
  ) => (value === 'deploy' ? emit('deploy', event, row) : emit('open', event, row))
</script>

<template>
  <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
    <ResourceVersionsControls
      v-model:search="search"
      v-model:shown-states="shownStates"
      v-model:hidden="hidden"
      :states="stateOptions"
      :columns="hideableColumns"
      :loading="loading"
      :can-export="!!tableEl"
      @refresh="(event) => emit('refresh', event)"
      @export="tableEl?.exportCsv({ filename: exportName })"
    />

    <Card :padded="false">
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
                v-if="versionHref || !listensToOpen()"
                :label="value"
                :href="versionHref?.(row)"
                @click="(event: MouseEvent) => emit('open', event, row)"
              />
              <Button
                v-else
                variant="link"
                class="min-w-0 max-w-full"
                :title="value"
                @click="(event: MouseEvent) => emit('open', event, row)"
              >
                <span class="truncate">{{ value }}</span>
              </Button>
              <span
                v-if="row.id === latestId"
                class="shrink-0 text-body-sm text-(--text-muted)"
              >
                Latest
              </span>
            </div>
          </template>

          <template #cell-description="{ value }">
            <span class="truncate text-body-sm text-(--text-muted)">{{ value }}</span>
          </template>

          <template #cell-state="{ value }">
            <Tag
              :label="stateOf(value).label"
              :variant="stateOf(value).variant"
              :severity="stateOf(value).severity"
              size="medium"
            />
          </template>

          <template #cell-createdAt="{ row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Tooltip :content="row.author">
                <Avatar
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
