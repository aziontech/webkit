<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceTabsOf } from './detail-resource.resource-copy'
  import ResourceBuildTab, {
    type ResourceBuildEmits,
    type ResourceBuildSettings
  } from './detail-resource-resource-build-tab.vue'
  import ResourceTabBar from './detail-resource-resource-tab-bar.vue'
  import TabRouteEmpty from './detail-resource-tab-route-empty.vue'

  export interface ResourceBuildPageProps {
    /** The resource name, the page heading and the tab addresses. */
    name: string
    /** The stored build settings the form starts from; left out, the defaults of a new resource. */
    settings?: ResourceBuildSettings
    /** The connected repository, owner and name. */
    repository?: string
    /** The framework preset the build runs with; empty hides its row. */
    framework?: string
    /** The API token the build deploys with; empty hides its band. */
    token?: string
    /** A repository is connected: the Git repository band lists it with its branches instead of the connect card. */
    connected?: boolean
    /** A save is in flight; the parent sets it while it stores the settings, and the settings count as saved when it turns false. */
    saving?: boolean
    /** Where Manage connected providers leads; empty hides the link. */
    providersHref?: string
    /** The disconnect request is in flight: the dialog stays open and Disconnect spins; when it ends with no `disconnectError`, the dialog closes. */
    disconnecting?: boolean
    /** Why the disconnect was refused, shown in the dialog, which stays open for another try. */
    disconnectError?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceBuildPageProps>(), {
    settings: undefined,
    repository: '',
    framework: '',
    token: '',
    connected: false,
    saving: false,
    providersHref: '',
    disconnecting: false,
    disconnectError: '',
    labels: () => ({})
  })

  const emit = defineEmits<ResourceBuildEmits>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const currentTab = ref('build')
  const buildTabEl = ref<InstanceType<typeof ResourceBuildTab> | null>(null)
  const activeTab = computed({
    get: () => currentTab.value,
    set: async (value) => {
      if (value === currentTab.value) return
      if (buildTabEl.value && !(await buildTabEl.value.confirmLeave())) return
      currentTab.value = value
    }
  })
  const tabs = computed(() => resourceTabsOf(copy.value))
  const tabLabel = computed(
    () => tabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :heading="name"
      :tabs="tabs"
    />

    <div class="relative flex min-h-0 flex-1 flex-col">
      <ResourceBuildTab
        v-if="activeTab === 'build'"
        ref="buildTabEl"
        :connected="connected"
        :settings="settings"
        :repository="repository"
        :framework="framework"
        :token="token"
        :saving="saving"
        :disconnecting="disconnecting"
        :disconnect-error="disconnectError"
        :providers-href="providersHref"
        :labels="labels"
        @disconnect="(event) => emit('disconnect', event)"
        @connect="(event) => emit('connect', event)"
        @deploy="(event) => emit('deploy', event)"
        @save="(event, settings) => emit('save', event, settings)"
      />
      <TabRouteEmpty
        v-else
        :label="tabLabel"
        :href="`/resources/${name}/${activeTab}`"
        :labels="labels"
      />
    </div>
  </div>
</template>
