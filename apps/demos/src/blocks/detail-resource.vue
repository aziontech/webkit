<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import {
    hintSegments,
    RESOURCE_COPY,
    type ResourceCopy,
    resourceMenu,
    resourceTabsOf
  } from './detail-resource.resource-copy'
  import ResourceErrorState from './detail-resource-resource-error-state.vue'
  import ResourceGetStarted from './detail-resource-resource-get-started.vue'
  import ResourcePageSkeleton from './detail-resource-resource-page-skeleton.vue'
  import ResourceSummaryCard from './detail-resource-resource-summary-card.vue'
  import ResourceTabBar from './detail-resource-resource-tab-bar.vue'
  import TabRouteEmpty from './detail-resource-tab-route-empty.vue'

  /** A tab of the resource page. */
  export type ResourceDetailTab = 'overview' | 'versions' | 'build' | 'deployments' | 'settings'

  /** The resource the page shows. */
  export interface ResourceDetailResource {
    /** Slug name, used in the tab routes and the CLI link command. */
    name: string
    /** The live address, without the scheme; Visit and both address links open it. */
    domain: string
    /** The deployment that serves the address; empty when it was never deployed, which shows the Not deployed yet state. */
    deploymentId: string
    /** The link of that deployment's page, from the app; empty shows the ID as text. */
    deploymentHref?: string
    /** The environment of that deployment, shown as a tag. */
    environment: string
    /** The status label. */
    status: string
    /** The status color. */
    statusSeverity: StatusIndicatorSeverity
    /** When the resource was created, shown as a relative time. */
    createdAt: Date
    /** Who created it, shown with an avatar. */
    createdBy: string
    /** The creator's photo URL; empty shows the initials. */
    createdByAvatar?: string
    /** The framework preset label. */
    framework: string
    /** The framework icon class, a colored icon such as az-color az-nextjs. */
    frameworkIcon: string
    /** The facts the data source cannot supply; each reads Not available instead of a value, None or Not deployed, and an unavailable framework is hidden. */
    unavailable?: ResourceDetailFact[]
    /** When it last changed, as an ISO 8601 string; with created unavailable, the card shows Last modified in its place. */
    modifiedAt?: string
    /** Who changed it last. */
    modifiedBy?: string
  }

  /** A fact of the summary card the data source may not supply. */
  export type ResourceDetailFact = 'deployment' | 'domains' | 'status' | 'created' | 'framework'

  /** The page copy; any key replaces the English default. */
  export type ResourceDetailLabels = Partial<ResourceCopy>

  export interface ResourceDetailProps {
    /** The resource the page shows. Left out, with nothing loading or failed, the not-found state renders. */
    resource?: ResourceDetailResource
    /** True while the resource loads; with no resource yet, the resource page wire stands in for the page. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Try again. Empty when the load did not fail. */
    error?: ResourceErrorInput
    /** The address of the resources list the not-found state links back to. */
    resourcesHref?: string
    /** Builds the address a tab with no slot content links to. Left out, the tab links to its route under the resources list (`/resources/web-app/versions`). */
    tabHref?: (tab: ResourceDetailTab) => string
    /** Address of the Events page filtered to this resource; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this resource; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ResourceDetailLabels
  }

  const props = withDefaults(defineProps<ResourceDetailProps>(), {
    resource: undefined,
    loading: false,
    error: '',
    resourcesHref: '/resources',
    tabHref: undefined,
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** An item of the … menu on the tabs line was picked, `copy-url`, `logs` or `metrics`. */
    'resource-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
    'connect-repository': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const activeTab = defineModel<ResourceDetailTab>('tab', { default: 'overview' })

  defineSlots<{
    /** The Versions tab; left out, the tab links to its own route. */
    versions?(props: { resource: ResourceDetailResource }): unknown
    /** The Build tab; left out, the tab links to its own route. */
    build?(props: { resource: ResourceDetailResource }): unknown
    /** The Deployments tab; left out, the tab links to its own route. */
    deployments?(props: { resource: ResourceDetailResource }): unknown
    /** The Settings tab; left out, the tab links to its own route. */
    settings?(props: { resource: ResourceDetailResource }): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const skeleton = computed(() => props.loading && !props.resource)
  const failure = computed<ResourceErrorInput>(
    () => props.error || (props.resource ? '' : { status: 404 })
  )

  const resourceTabs = computed(() => resourceTabsOf(copy.value))
  const { enterFrom } = useEnterFrom(() => resourceTabs.value.map((tab) => tab.value), activeTab)

  const menu = computed(() => {
    const { domain = '', deploymentId = '', unavailable = [] } = props.resource ?? {}
    return resourceMenu(copy.value, {
      addressed:
        Boolean(domain && deploymentId) &&
        !unavailable.includes('deployment') &&
        !unavailable.includes('domains')
    })
  })

  const tabAddress = computed(() =>
    props.tabHref
      ? props.tabHref(activeTab.value)
      : `/resources/${props.resource?.name ?? ''}/${activeTab.value}`
  )

  const tabLabel = computed(
    () => resourceTabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourcePageSkeleton
      v-if="skeleton"
      :label="copy.loadingResource"
    />
    <ResourceErrorState
      v-else-if="failure || !resource"
      :error="failure"
      :name="resource?.name ?? ''"
      :resources-href="resourcesHref"
      :labels="labels"
      @retry="(event) => emit('retry', event)"
    />
    <template v-else>
      <ResourceTabBar
        v-model="activeTab"
        :heading="resource.name"
        :tabs="resourceTabs"
        :menu="menu"
        :logs-href="logsHref"
        :metrics-href="metricsHref"
        :menu-label="copy.resourceActions"
        @menu-select="(event, value) => emit('resource-action', event, value)"
      />

      <Transition
        mode="out-in"
        enter-active-class="
        data-[enter-from=end]:animate-content-enter-from-end
        data-[enter-from=start]:animate-content-enter-from-start
        not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
      "
      >
        <div
          v-if="activeTab === 'overview'"
          :data-enter-from="enterFrom ?? undefined"
          class="relative flex min-h-0 flex-1 flex-col"
        >
          <section class="min-h-0 flex-1">
            <div class="flex min-h-full flex-col">
              <div class="layout-column layout-boundary flex min-w-0 flex-col">
                <section
                  class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
                >
                  <ResourceSummaryCard
                    :resource="resource"
                    :labels="labels"
                  >
                    <template #source>
                      <Button
                        variant="link"
                        :label="copy.connectRepository"
                        @click="(event: MouseEvent) => emit('connect-repository', event)"
                      />
                    </template>
                    <p
                      class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
                    >
                      <template
                        v-for="(segment, index) in hintSegments(copy.deployHint)"
                        :key="index"
                      >
                        <span
                          v-if="segment.slot === 'drop'"
                          class="hidden pointer-fine:inline"
                          >{{ copy.deployHintDrop }}</span
                        >
                        <code
                          v-else-if="segment.slot === 'command'"
                          class="text-body-code-sm text-(--text-default)"
                          >platform deploy</code
                        >
                        <template v-else>{{ segment.text }}</template>
                      </template>
                    </p>
                  </ResourceSummaryCard>

                  <ResourceGetStarted
                    :name="resource.name"
                    :labels="labels"
                  />
                </section>
              </div>
            </div>
          </section>
        </div>
        <div
          v-else
          :key="activeTab"
          :data-enter-from="enterFrom ?? undefined"
          class="relative flex min-h-0 flex-1 flex-col"
        >
          <slot
            v-if="$slots[activeTab]"
            :name="activeTab"
            :resource="resource"
          />
          <TabRouteEmpty
            v-else
            :label="tabLabel"
            :href="tabAddress"
            :labels="labels"
          />
        </div>
      </Transition>
    </template>
  </div>
</template>
