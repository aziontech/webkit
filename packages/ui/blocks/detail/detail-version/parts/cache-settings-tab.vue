<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { blankSetting, type CacheSetting, cacheSummary } from '../detail-version-cache'
  import { sampleCacheSettings } from '../sample'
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

  export interface CacheSettingsTabProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CacheSettingsTabProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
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
  const cacheSettings = ref<CacheSetting[]>(
    sampleCacheSettings.map((setting) => ({
      ...setting,
      varyByMethod: [...setting.varyByMethod],
      deviceGroups: [...setting.deviceGroups]
    }))
  )
  const rows = computed(() =>
    cacheSettings.value.map((setting) => ({
      ...setting,
      browserCache: cacheSummary(copy.value, setting.browserBehavior, setting.browserMaxAge),
      edgeCache: cacheSummary(copy.value, setting.edgeBehavior, setting.edgeMaxAge)
    }))
  )

  const search = ref('')
  const tableEl = ref<TableExposed | null>(null)

  const drawerOpen = ref(false)
  const editingId = ref('')
  const form = reactive(blankSetting())
  const errors = reactive({ name: '' })
  const drawerTitle = computed(() =>
    editingId.value ? copy.value.editCacheSettings : copy.value.addCacheSettings
  )

  const openSetting = (setting?: CacheSetting) => {
    editingId.value = setting?.id ?? ''
    const source = setting ?? blankSetting()
    Object.assign(form, blankSetting(), {
      ...source,
      varyByMethod: [...source.varyByMethod],
      deviceGroups: [...source.deviceGroups]
    })
    errors.name = ''
    drawerOpen.value = true
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )

  const submit = () => {
    errors.name = form.name.trim() ? '' : copy.value.cacheNameError
    if (errors.name) return
    const record = { ...form, name: form.name.trim() }
    const existing = cacheSettings.value.find((setting) => setting.id === editingId.value)
    if (existing) Object.assign(existing, record, { modifiedAt: new Date().toISOString() })
    else
      cacheSettings.value = [
        ...cacheSettings.value,
        {
          ...record,
          id: String(7100 + cacheSettings.value.length + 1),
          author: 'John Smith',
          modifiedAt: new Date().toISOString()
        }
      ]
    drawerOpen.value = false
    toast.success(
      existing ? copy.value.cacheSaved(record.name) : copy.value.cacheAdded(record.name),
      { description: copy.value.draftChangeNote }
    )
  }
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesText(
        row,
        search.value,
        cacheColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
      >
        <ListTabHeader
          :title="copy.cacheTitle"
          :description="copy.cacheDescription"
          :action-label="copy.addCacheSettings"
          action-icon="az az-plus"
          @action="openSetting()"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:search="search"
            :search-label="copy.searchCacheSettings"
            :table="tableEl"
            csv-filename="web-app-cache-settings.csv"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Card :padded="false">
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingRows"
                :columns="cacheColumns"
                row-key="id"
                sortable
                :bordered="false"
                :aria-label="copy.cacheTableLabel"
              >
                <template #cell-name="{ row }">
                  <Button
                    variant="link"
                    class="min-w-0 max-w-full"
                    :title="row.name"
                    @click="openSetting(row)"
                  >
                    <span class="truncate">{{ row.name }}</span>
                  </Button>
                </template>
                <template #cell-tieredCache="{ value }">
                  <Tag
                    :label="value ? copy.enabled : copy.disabled"
                    :severity="value ? 'success' : 'neutral'"
                    size="medium"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :search="search"
                    :no-match="copy.noMatchingCacheSettings"
                    :empty-title="copy.noCacheSettings"
                    icon="az az-database"
                    :empty-action-label="copy.addCacheSettings"
                    :labels="labels"
                    @clear="search = ''"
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
        :title="drawerTitle"
        :description="copy.cacheDrawerDescription"
        :submit-label="editingId ? copy.save : copy.addCacheSettings"
        :labels="labels"
        @submit="submit"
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
          :labels="labels"
        />
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
