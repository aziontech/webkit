<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import {
    type ResourceVersionRow,
    resourceVersions,
    resourceVersionStates as versionStates
  } from '../sample'

  export interface ResourceVersionsTableProps {
    /** The versions; left out, the sample. */
    versions?: ResourceVersionRow[]
    /** The id of the newest version, marked Latest; left out, the first row. */
    latestId?: string
    /** The list is loading; the parent sets it while a refresh runs. */
    loading?: boolean
    /** The file name of the CSV export. */
    exportFilename?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceVersionsTableProps>(), {
    versions: undefined,
    latestId: '',
    loading: false,
    exportFilename: 'versions.csv',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Filter was pressed; the parent opens its filter. */
    filter: [event: MouseEvent]
    /** Refresh was pressed; the parent reloads the versions and sets loading. */
    refresh: [event: MouseEvent]
    /** Columns was pressed; the parent opens its column picker. */
    columns: [event: MouseEvent]
    /** An action of a row menu was picked: open or deploy. */
    'row-action': [
      event: MouseEvent | KeyboardEvent,
      payload: { value: DropdownMenuItemValue; version: ResourceVersionRow }
    ]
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

  const versionState = (value: string) => versionStates[value] ?? { label: value }

  const deployable = ['ready', 'active']
  const versions = computed(() => props.versions ?? (props.loading ? [] : resourceVersions))
  const latestId = computed(() => props.latestId || versions.value[0]?.id || '')

  const search = ref('')
  const page = ref(1)
  const tableEl = ref<TableExposed | null>(null)
  const columnVisibility = ref({})

  const matchingVersions = computed(() =>
    versions.value.filter((row) =>
      matchesText(
        row,
        search.value,
        columns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
    <header class="flex items-center gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow items-center gap-(--spacing-xs)">
        <div class="flex shrink-0 items-center">
          <Button
            :label="copy.filter"
            variant="outline"
            size="medium"
            icon="az az-filter"
            @click="(event: MouseEvent) => emit('filter', event)"
          />
        </div>
        <div class="flex min-w-36 grow basis-(--container-2xs)">
          <Input
            v-model="search"
            size="medium"
            :placeholder="copy.searchVersions"
            :aria-label="copy.searchVersions"
            class="w-full"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </div>
      </div>
      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <Tooltip
          :content="copy.refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            :aria-label="copy.refresh"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
        <Tooltip
          :content="copy.downloadCsv"
          class="shrink-0"
        >
          <IconButton
            icon="az az-download"
            variant="outline"
            size="medium"
            :disabled="!tableEl"
            :aria-label="copy.downloadCsv"
            @click="tableEl?.exportCsv({ filename: exportFilename })"
          />
        </Tooltip>
        <Tooltip
          :content="copy.columns"
          class="shrink-0"
        >
          <IconButton
            icon="az az-columns-3"
            variant="outline"
            size="medium"
            :aria-label="copy.columns"
            @click="(event: MouseEvent) => emit('columns', event)"
          />
        </Tooltip>
      </div>
    </header>

    <Card :padded="false">
      <template #default>
        <DataTable
          ref="tableEl"
          v-model:columnVisibility="columnVisibility"
          :data="matchingVersions"
          :columns="columns"
          row-key="id"
          sortable
          :bordered="false"
          :loading="loading"
        >
          <template #cell-name="{ value, row }">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate text-body-code-sm text-(--text-default)">{{ value }}</span>
              <span
                v-if="row.id === latestId"
                class="shrink-0 text-body-sm text-(--text-muted)"
              >
                {{ copy.latest }}
              </span>
            </div>
          </template>

          <template #cell-description="{ value }">
            <span class="truncate text-body-sm text-(--text-muted)">{{ value }}</span>
          </template>

          <template #cell-state="{ value }">
            <Tag
              :label="versionState(value).label"
              :variant="versionState(value).variant"
              :severity="versionState(value).severity"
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
              @select="
                (event, value) =>
                  emit('row-action', event, { value, version: row as ResourceVersionRow })
              "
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
                  value="open"
                  :label="copy.openConfiguration"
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
                  :disabled="!deployable.includes(row.state)"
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
