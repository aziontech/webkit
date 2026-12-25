<script setup lang="ts">
  import ConfigProvider from '@aziontech/ui/config-provider'
  import { computed, onScopeDispose, ref } from 'vue'

  import ResourceTabBar from '../parts/resource-tab-bar.vue'
  import ResourceVersionsTab from '../parts/resource-versions-tab.vue'
  import TabRouteEmpty from '../parts/tab-route-empty.vue'
  import { RESOURCE_COPY, resourceTabsOf } from '../resource-copy'
  import { type ResourceVersionRow, resourceVersions, sampleNow, sampleResource } from '../sample'

  const emit = defineEmits<{
    /** New version was pressed. */
    'add-version': [event: MouseEvent]
    /** Deploy was picked on a version row. */
    deploy: [event: MouseEvent | KeyboardEvent, version: ResourceVersionRow]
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
    class="flex min-h-0 flex-1 flex-col"
  >
    <div class="flex min-h-0 flex-1 flex-col">
      <ResourceTabBar
        v-model="activeTab"
        :heading="sampleResource.name"
        :tabs="tabs"
      />

      <div
        v-if="activeTab === 'versions'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <ResourceVersionsTab
          :versions="resourceVersions"
          :loading="loading"
          export-name="analytics-app-versions.csv"
          :version-href="(version) => `/resources/analytics-app/versions/${version.id}`"
          @add-version="(event) => emit('add-version', event)"
          @refresh="refresh"
          @deploy="(event, version) => emit('deploy', event, version)"
        />
      </div>
      <div
        v-else
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/analytics-app/${activeTab}`"
        />
      </div>
    </div>
  </ConfigProvider>
</template>
