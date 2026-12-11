<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import ResourceErrorState from './parts/resource-error-state.vue'
  import ResourceGetStarted from './parts/resource-get-started.vue'
  import ResourcePageSkeleton from './parts/resource-page-skeleton.vue'
  import ResourceSummaryCard from './parts/resource-summary-card.vue'
  import ResourceTabBar from './parts/resource-tab-bar.vue'
  import TabRouteEmpty from './parts/tab-route-empty.vue'
  import { resourceTabs, sampleResource } from './sample'

  /** A tab of the resource page. */
  export type ResourceDetailTab = 'overview' | 'versions' | 'build' | 'deployments'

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
  }

  export interface ResourceDetailProps {
    /** The resource the page shows. Left out, the sample renders. */
    resource?: ResourceDetailResource
    /** True while the resource loads: the resource page wire stands in for the page. */
    loading?: boolean
    /** The failed request: 401 or 403 shows the permission state, 404 not found, anything else the error with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<ResourceDetailProps>(), {
    resource: undefined,
    loading: false,
    error: null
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

  const resource = computed<ResourceDetailResource>(() => props.resource ?? sampleResource)

  const subject = computed(() => props.resource?.name ?? 'this resource')

  const { enterFrom } = useEnterFrom(
    resourceTabs.map((tab) => tab.value),
    activeTab
  )

  const tabLabel = computed(
    () => resourceTabs.find((tab) => tab.value === activeTab.value)?.label ?? ''
  )
</script>

<template>
  <ResourcePageSkeleton
    v-if="loading"
    label="Loading resource."
  />
  <ResourceErrorState
    v-else-if="error"
    :error="error"
    :label="subject"
    @retry="(event) => emit('retry', event)"
  />
  <div
    v-else
    class="flex min-h-0 flex-1 flex-col"
  >
    <h1 class="sr-only">{{ resource.name }}</h1>
    <ResourceTabBar
      v-model="activeTab"
      :tabs="resourceTabs"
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
                  @action="(event, value) => emit('resource-action', event, value)"
                >
                  <template #source>
                    <Button
                      variant="link"
                      label="Connect Git repository"
                      @click="(event: MouseEvent) => emit('connect-repository', event)"
                    />
                  </template>
                  <p
                    class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
                  >
                    To deploy to Production,
                    <span class="hidden pointer-fine:inline"
                      >drop your project anywhere on this page,
                    </span>
                    connect Git, or run
                    <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
                    via the CLI.
                  </p>
                </ResourceSummaryCard>

                <ResourceGetStarted :name="resource.name" />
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
        <TabRouteEmpty
          :label="tabLabel"
          :href="`/resources/${resource.name}/${activeTab}`"
        />
      </div>
    </Transition>
  </div>
</template>
