<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import { blankSetting, type CacheSetting, cacheSummary } from '../detail-version-cache'
  import {
    emptyFilter,
    filterProperties,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import CacheBrowserGroup from './cache-browser-group.vue'
  import CacheEdgeGroup from './cache-edge-group.vue'
  import CacheGeneralGroup from './cache-general-group.vue'
  import CacheKeyGroup from './cache-key-group.vue'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface CacheSettingsTabProps extends RecordListProps<CacheSetting> {
    /** Names of the version's device groups; offered in the drawer. */
    deviceGroups?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheSettingsTabProps>(), {
    records: undefined,
    deviceGroups: () => [],
    loading: false,
    saving: false,
    error: '',
    deleting: false,
    deleteError: '',
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, record: CacheSetting]
    remove: [event: MouseEvent, record: CacheSetting]
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const cacheColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      principal: true,
      hideable: false,
      sortable: true
    },
    { accessorKey: 'browserCache', header: copy.value.columnBrowserCache, minWidth: 140 },
    { accessorKey: 'edgeCache', header: copy.value.columnEdgeCache, minWidth: 140 },
    { accessorKey: 'tieredCache', header: copy.value.columnTieredCache, minWidth: 120 },
    { accessorKey: 'modifiedAt', header: copy.value.columnModified, minWidth: 160 }
  ])
  const {
    records: cacheSettings,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent,
    removeSent
  } = useRecordList(props)
  const deviceGroupNames = computed(() => [
    ...new Set([...props.deviceGroups, ...(editing.value?.deviceGroups ?? [])])
  ])
  const rows = computed(() =>
    cacheSettings.value.map((setting) => ({
      ...setting,
      browserCache: cacheSummary(copy.value, setting.browserBehavior, setting.browserMaxAge),
      edgeCache: cacheSummary(copy.value, setting.edgeBehavior, setting.edgeMaxAge)
    }))
  )

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive(blankSetting())
  const errors = reactive({ name: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return copy.value.addCacheSettings
    return props.readonly ? copy.value.cacheTableLabel : copy.value.editCacheSettings
  })

  const openSetting = (setting?: CacheSetting) => {
    const source = cacheSettings.value.find((entry) => entry.id === setting?.id) ?? blankSetting()
    Object.assign(form, blankSetting(), {
      ...source,
      varyByMethod: [...source.varyByMethod],
      deviceGroups: [...source.deviceGroups]
    })
    errors.name = ''
    openRecord(setting)
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )

  const submit = (event: Event) => {
    errors.name = form.name.trim() ? '' : copy.value.cacheNameError
    if (errors.name) return
    emit('submit', event, {
      ...form,
      varyByMethod: [...form.varyByMethod],
      deviceGroups: [...form.deviceGroups],
      id: editingId.value,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim()
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    removeSent()
  }
  const properties = computed(() => filterProperties(cacheColumns.value, rows.value))
  const filtered = computed(() => isFiltered(query.value))
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        cacheColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingRows.value.length === 0)
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <ListTabHeader
          :title="copy.cacheTitle"
          :description="copy.cacheDescription"
          :action-label="readonly ? '' : copy.addCacheSettings"
          action-icon="az az-plus"
          @action="openSetting()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            :filter-label="copy.filterCacheSettings"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-cache-settings.csv"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingRows"
                :columns="cacheColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                :aria-label="copy.cacheTableLabel"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openSetting(row)"
                  />
                </template>
                <template #cell-tieredCache="{ value }">
                  <StatusIndicator
                    :label="value ? copy.enabled : copy.disabled"
                    :severity="value ? 'success' : 'neutral'"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :author-avatar="row.authorAvatar"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :filtered="filtered"
                    :no-match="copy.noMatchingCacheSettings"
                    :empty-title="copy.noCacheSettings"
                    icon="az az-database"
                    :empty-action-label="readonly ? '' : copy.addCacheSettings"
                    :labels="labels"
                    @clear="query = emptyFilter()"
                    @add="openSetting()"
                  />
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>

      <RecordDrawer
        v-model:open="drawerOpen"
        :draft="form"
        :title="drawerTitle"
        :description="copy.cacheDrawerDescription"
        :submit-label="editingId ? copy.save : copy.add"
        :remove-label="editingId ? copy.remove : ''"
        :remove-title="copy.removeCacheSettings"
        :record-name="editing?.name"
        :deleting="deleting"
        :delete-error="deleteError"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        :labels="labels"
        @submit="submit"
        @remove="remove"
      >
        <CacheGeneralGroup
          :form="form"
          :name-error="errors.name"
          :labels="labels"
        />
        <CacheBrowserGroup
          :form="form"
          :labels="labels"
        />
        <CacheEdgeGroup
          :form="form"
          :labels="labels"
        />
        <CacheKeyGroup
          :form="form"
          :device-groups="deviceGroupNames"
          :labels="labels"
        />
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
