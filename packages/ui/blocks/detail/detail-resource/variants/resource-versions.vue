<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed, ref } from 'vue'

  import ResourceTabBar from '../parts/resource-tab-bar.vue'
  import ResourceVersionsTable from '../parts/resource-versions-table.vue'
  import TabRouteEmpty from '../parts/tab-route-empty.vue'
  import { resourceTabs as tabs, sampleNow } from '../sample'

  const activeTab = ref('versions')
  const tabLabel = computed(() => tabs.find((tab) => tab.value === activeTab.value)?.label ?? '')
</script>

<template>
  <ConfigProvider
    :now="sampleNow"
    class="flex min-h-0 flex-1 flex-col"
  >
    <div class="flex min-h-0 flex-1 flex-col">
      <ResourceTabBar
        v-model="activeTab"
        :tabs="tabs"
      />

      <div
        v-if="activeTab === 'versions'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <section class="flex min-h-0 flex-1 flex-col">
          <div class="flex min-h-full flex-1 flex-col">
            <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
              <PageHeader
                title="Versions"
                description="Each version is an isolated snapshot of this resource's configuration. Open one to view it, or deploy a Ready version."
                size="small"
              >
                <template #actions>
                  <Button
                    label="New version"
                    icon="az az-plus"
                    variant="outline"
                    size="medium"
                  />
                </template>
              </PageHeader>

              <ResourceVersionsTable
                :version-href="(version) => `/resources/analytics-app/versions/${version.id}`"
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
          :href="`/resources/analytics-app/${activeTab}`"
        />
      </div>
    </div>
  </ConfigProvider>
</template>
