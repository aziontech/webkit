<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, onScopeDispose, ref } from 'vue'

  import ResourceTabBar from '../parts/resource-tab-bar.vue'
  import ResourceVersionsTable from '../parts/resource-versions-table.vue'
  import TabRouteEmpty from '../parts/tab-route-empty.vue'
  import { RESOURCE_COPY, resourceTabsOf } from '../resource-copy'
  import { type ResourceVersionRow, resourceVersions, sampleNow, sampleResource } from '../sample'

  const emit = defineEmits<{
    /** Add version was pressed. */
    'add-version': [event: MouseEvent]
    /** Filter was pressed on the versions table. */
    filter: [event: MouseEvent]
    /** Columns was pressed on the versions table. */
    columns: [event: MouseEvent]
    /** An action of a version row menu was picked. */
    'row-action': [
      event: MouseEvent | KeyboardEvent,
      payload: { value: DropdownMenuItemValue; version: ResourceVersionRow }
    ]
  }>()

  const tabs = resourceTabsOf(RESOURCE_COPY)
  const activeTab = ref('versions')
  const tabLabel = computed(() => tabs.find((tab) => tab.value === activeTab.value)?.label ?? '')

  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  const refresh = () => {
    if (loading.value) return
    loading.value = true
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }
  onScopeDispose(() => clearTimeout(refreshTimer))
</script>

<template>
  <ConfigProvider
    data-block="detail/detail-resource"
    :now="sampleNow"
    class="min-h-0 flex-1"
  >
    <div class="flex h-full min-h-0 flex-col">
      <ResourceTabBar
        v-model="activeTab"
        :heading="sampleResource.name"
        :tabs="tabs"
      />

      <div
        v-if="activeTab === 'versions'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <section class="min-h-0 flex-1">
          <div class="flex min-h-full flex-col">
            <div class="layout-column layout-boundary flex min-w-0 flex-col">
              <PageHeader
                title="Versions"
                description="Each version is an isolated snapshot of this resource's configuration. Open one to view it, or deploy a Ready version."
                size="small"
                :heading-level="2"
              >
                <template #actions>
                  <Button
                    label="Add version"
                    icon="az az-plus"
                    variant="outline"
                    size="medium"
                    @click="(event: MouseEvent) => emit('add-version', event)"
                  />
                </template>
              </PageHeader>

              <ResourceVersionsTable
                :versions="resourceVersions"
                :loading="loading"
                export-filename="analytics-app-versions.csv"
                @refresh="refresh"
                @filter="(event) => emit('filter', event)"
                @columns="(event) => emit('columns', event)"
                @row-action="(event, payload) => emit('row-action', event, payload)"
              />
            </div>
          </div>
        </section>
      </div>
      <div
        v-else
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/analytics-app?tab=${activeTab}`"
        />
      </div>
    </div>
  </ConfigProvider>
</template>
