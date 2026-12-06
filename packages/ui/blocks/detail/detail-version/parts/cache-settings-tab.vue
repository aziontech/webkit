<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Tag from '@aziontech/ui/tag'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import { blankSetting, type CacheSetting, cacheSummary } from '../detail-version-cache'
  import type { RecordListProps } from '../detail-version-lists'
  import { sampleCacheSettings } from '../sample'
  import CacheBrowserGroup from './cache-browser-group.vue'
  import CacheEdgeGroup from './cache-edge-group.vue'
  import CacheGeneralGroup from './cache-general-group.vue'
  import CacheKeyGroup from './cache-key-group.vue'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  const props = withDefaults(defineProps<RecordListProps<CacheSetting>>(), {
    records: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: CacheSetting]
    remove: [event: MouseEvent, record: CacheSetting]
  }>()

  const cacheColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'browserCache', header: 'Browser cache', minWidth: 140 },
    { accessorKey: 'edgeCache', header: 'Edge cache', minWidth: 140 },
    { accessorKey: 'tieredCache', header: 'Tiered cache', minWidth: 120 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: cacheSettings,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleCacheSettings)
  const rows = computed(() =>
    cacheSettings.value.map((setting) => ({
      ...setting,
      browserCache: cacheSummary(setting.browserBehavior, setting.browserMaxAge),
      edgeCache: cacheSummary(setting.edgeBehavior, setting.edgeMaxAge)
    }))
  )

  const search = ref('')
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive(blankSetting())
  const errors = reactive({ name: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return 'Add cache settings'
    return props.readonly ? 'Cache settings' : 'Edit cache settings'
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
    errors.name = form.name.trim() ? '' : 'Enter a name for this cache setting.'
    if (errors.name) return
    emit('submit', event, {
      ...form,
      varyByMethod: [...form.varyByMethod],
      deviceGroups: [...form.deviceGroups],
      id: editingId.value,
      author: editing.value?.author ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim()
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    void sent()
  }
  const matchingRows = computed(() =>
    rows.value.filter((row) =>
      matchesText(
        row,
        search.value,
        cacheColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
      >
        <ListTabHeader
          title="Cache Settings"
          description="How responses are cached at the edge and in browsers. A rule picks one with the Set cache policy behavior."
          :action-label="readonly ? '' : 'Add cache settings'"
          action-icon="az az-plus"
          @action="openSetting()"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:search="search"
            search-label="Search cache settings"
            :table="tableEl"
            csv-filename="web-app-cache-settings.csv"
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
                :loading="loading"
                aria-label="Cache settings"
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
                    :label="value ? 'Enabled' : 'Disabled'"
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
                    no-match="No matching cache settings"
                    empty-title="No cache settings yet"
                    icon="az az-database"
                    :empty-action-label="readonly ? '' : 'Add cache settings'"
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
        :draft="form"
        :title="drawerTitle"
        description="How long browsers and the edge keep a response, and what makes two requests two cached objects."
        :submit-label="editingId ? 'Save' : 'Add cache settings'"
        :remove-label="editingId ? 'Remove' : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        @submit="submit"
        @remove="remove"
      >
        <CacheGeneralGroup
          :form="form"
          :name-error="errors.name"
        />
        <CacheBrowserGroup :form="form" />
        <CacheEdgeGroup :form="form" />
        <CacheKeyGroup :form="form" />
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
