<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { hintSegments, RESOURCE_COPY, type ResourceCopy, resourceTabsOf } from './resource-detail.resource-copy'
  import { sampleResource } from './resource-detail.sample'
  import ResourceGetStarted from './resource-detail-resource-get-started.vue'
  import ResourceLoadState from './resource-detail-resource-load-state.vue'
  import ResourceSummaryCard from './resource-detail-resource-summary-card.vue'
  import ResourceTabBar from './resource-detail-resource-tab-bar.vue'
  import TabRouteEmpty from './resource-detail-tab-route-empty.vue'

  /** A tab of the resource page. */
  export type ResourceDetailTab = 'overview' | 'versions' | 'build' | 'deployments' | 'settings'

  /** The resource the page shows. */
  export interface ResourceDetailResource {
    /** Slug name, used in the tab routes and the CLI link command. */
    name: string
    /** The live address, without the scheme; Visit and both address links open it. */
    domain: string
    /** The deployment that serves the address, linked to its page; empty when it was never deployed, which shows the Not deployed yet state. */
    deploymentId: string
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
    /** The resource the page shows. Left out, the sample renders. */
    resource?: ResourceDetailResource
    /** The resource is loading; with no resource yet, the page draws its skeleton. */
    loading?: boolean
    /** The message the failed state shows, with Retry; empty when the load did not fail. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ResourceDetailLabels
  }

  const props = withDefaults(defineProps<ResourceDetailProps>(), {
    resource: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'resource-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
    'connect-repository': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const activeTab = defineModel<ResourceDetailTab>('tab', { default: 'overview' })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const blocked = computed(() => props.error !== '' || (props.loading && !props.resource))
  const resource = computed<ResourceDetailResource>(() => props.resource ?? sampleResource)
  const heading = computed(
    () => props.resource?.name ?? (blocked.value ? copy.value.resource : resource.value.name)
  )

  const { formatRelativeTime } = useLocale()
  const created = computed(() =>
    copy.value.byline(formatRelativeTime(resource.value.createdAt), resource.value.createdBy)
  )

  const resourceTabs = computed(() => resourceTabsOf(copy.value))
  const tabLabel = computed(
    () => resourceTabs.value.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <div
    data-block="detail/detail-resource"
    class="flex min-h-0 flex-1 flex-col"
  >
    <ResourceTabBar
      v-model="activeTab"
      :heading="heading"
      :tabs="resourceTabs"
    />

    <Transition
      mode="out-in"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
    >
      <div
        v-if="blocked"
        :key="error ? 'error' : 'loading'"
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <ResourceLoadState
          :error="error"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
        />
      </div>
      <div
        v-else-if="activeTab === 'overview'"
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
                  :created="created"
                  :labels="labels"
                  @action="(event, value) => emit('resource-action', event, value)"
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
        class="relative flex min-h-0 flex-1 flex-col"
      >
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/${resource.name}?tab=${activeTab}`"
          :labels="labels"
        />
      </div>
    </Transition>
  </div>
</template>
