<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import IntegrationCard from '@aziontech/ui/integration-card'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { sampleApplications, sampleIntegrations } from './view-marketplace.sample'
  import { useViewMarketplace } from './view-marketplace.use-view-marketplace'
  import FeaturedIntegrations from './view-marketplace-featured-integrations.vue'
  import IntegrationDrawer from './view-marketplace-integration-drawer.vue'
  import IntegrationTilesLoading from './view-marketplace-integration-tiles-loading.vue'

  /** Where an integration runs. */
  export type MarketplaceContext = 'application' | 'firewall'

  /** One integration of the catalog. */
  export interface MarketplaceIntegration {
    /** Stable slug, used in the Configure link. */
    id: string
    /** The name on the tile and the drawer title. */
    name: string
    /** Who publishes it. */
    vendor: string
    /** Icon classes of its mark. */
    logo: string
    /** The category badge and filter value. */
    category: string
    /** Where it runs. */
    context: MarketplaceContext
    /** One sentence on the tile and in the drawer. */
    description: string
    /** The current version, as display text. */
    version: string
    /** When it changed last, as display text. */
    updated: string
    /** Listed in the Featured row. */
    featured: boolean
    /** The applications it already runs on. */
    installedOn: string[]
  }

  /** What an install sends. */
  export interface MarketplaceInstall {
    /** The integration to install. */
    integration: MarketplaceIntegration
    /** The application to install it on. */
    application: string
  }

  export interface MarketplaceProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    integrations?: MarketplaceIntegration[]
    /** The applications an integration can be installed on. Left out, the sample renders. */
    applications?: string[]
    /** The catalog is loading: the search disables and skeleton tiles hold the grid. */
    loading?: boolean
    /** The install request is in flight: Install spins in the drawer and the progress toast follows once it closes. */
    installing?: boolean
    /** Why the last install failed, shown in the danger alert and the failure toast with Reinstall. */
    error?: string
    /** The application the last install succeeded on; the drawer and a toast confirm it. */
    installedApplication?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Application a run already in flight, failed or finished was started on. */
    defaultApplication?: string
  }

  const props = withDefaults(defineProps<MarketplaceProps>(), {
    integrations: undefined,
    applications: undefined,
    loading: false,
    installing: false,
    error: '',
    installedApplication: '',
    defaultText: '',
    defaultApplication: ''
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
    install: [event: Event, payload: MarketplaceInstall]
  }>()

  const activeKey = defineModel<string>('activeKey', { default: '' })

  defineSlots<{
    /** The catalog's page header; left out, the block's own title, description and Documentation link. */
    header(): unknown
  }>()

  const CONTEXTS: Record<MarketplaceContext, string> = {
    application: 'Application',
    firewall: 'Firewall'
  }

  const source = computed<MarketplaceIntegration[]>(
    () => props.integrations ?? (props.loading ? [] : sampleIntegrations)
  )
  const catalog = ref<MarketplaceIntegration[]>([])
  watch(
    source,
    (next) => {
      catalog.value = next.map((item) => ({ ...item, installedOn: [...item.installedOn] }))
    },
    { immediate: true }
  )
  const applications = computed(() => props.applications ?? sampleApplications)

  const withStatus = (item: MarketplaceIntegration) => ({
    ...item,
    status: item.installedOn.length ? 'installed' : 'available'
  })

  const unique = (key: 'vendor' | 'category') =>
    [...new Set(catalog.value.map((item) => item[key]))].sort()

  const properties = computed(() => [
    { key: 'name', label: 'Name' },
    {
      key: 'vendor',
      label: 'Publisher',
      options: unique('vendor').map((value) => ({ value }))
    },
    {
      key: 'category',
      label: 'Category',
      options: unique('category').map((value) => ({ value }))
    },
    {
      key: 'context',
      label: 'Context',
      options: Object.entries(CONTEXTS).map(([value, label]) => ({ value, label }))
    },
    {
      key: 'status',
      label: 'Status',
      options: [
        { value: 'installed', label: 'Installed' },
        { value: 'available', label: 'Available' }
      ]
    }
  ])

  const { items, propertyFilterProps, status, filtersActive, clearFilters } = useCollection({
    items: () => catalog.value.map(withStatus),
    filtering: { fields: ['name', 'vendor', 'description'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    url: true
  })

  const featured = computed(() => catalog.value.filter((item) => item.featured))
  const gridItems = computed(() =>
    filtersActive.value ? items.value : items.value.filter((item) => !item.featured)
  )

  const { selected, run, install } = useViewMarketplace({
    catalog,
    activeKey,
    defaultApplication: props.defaultApplication,
    installing: () => props.installing,
    error: () => props.error,
    installedApplication: () => props.installedApplication,
    onInstall: (event, payload) => emit('install', event, payload)
  })

  const detailOpen = computed({
    get: () => activeKey.value !== '',
    set: (next: boolean) => {
      if (!next) activeKey.value = ''
    }
  })

  const onSelect = (event: MouseEvent, item: MarketplaceIntegration) => {
    activeKey.value = item.id
    emit('select', event, item)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <slot name="header">
        <PageHeader
          title="Marketplace"
          description="Find integrations that run on your applications."
        >
          <template #actions>
            <Button
              label="Documentation"
              aria-label="Documentation (opens in a new tab)"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/marketplace"
              target="_blank"
            />
          </template>
        </PageHeader>
      </slot>

      <div class="layout-section-start flex flex-1 flex-col">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <section
            v-if="loading"
            class="flex min-w-0 flex-col gap-(--layout-group-gap) pt-(--layout-group-gap)"
            aria-busy="true"
            aria-label="Loading integrations"
          >
            <PropertyFilter
              v-bind="propertyFilterProps"
              placeholder="Search integrations"
              aria-label="Search integrations"
              disabled
            />
            <IntegrationTilesLoading />
          </section>
          <div
            v-else
            class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pt-(--layout-group-gap)"
          >
            <FeaturedIntegrations
              v-if="!filtersActive"
              :items="featured"
              :context-labels="CONTEXTS"
              @select="onSelect"
            />

            <section
              class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)"
              aria-labelledby="marketplace-all"
            >
              <h2
                id="marketplace-all"
                class="text-title-sm text-(--text-default)"
              >
                {{ filtersActive ? 'All integrations' : 'More integrations' }}
              </h2>
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Search integrations"
                aria-label="Search integrations"
              />

              <EmptyState
                :heading-level="3"
                v-if="status === 'no-match'"
                size="medium"
                class="flex-1"
                icon="az az-filter-off"
                title="No matching integrations"
                description="No integration matches this search. Remove a filter to widen the results."
              >
                <template #actions>
                  <Button
                    label="Clear filters"
                    variant="outline"
                    size="small"
                    @click="clearFilters"
                  />
                </template>
              </EmptyState>

              <ul
                v-else
                class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 sm:grid-cols-2 xl:grid-cols-3"
              >
                <li
                  v-for="item in gridItems"
                  :key="item.id"
                  class="flex min-w-0"
                  :data-integration="item.id"
                >
                  <IntegrationCard
                    class="w-full"
                    :title="item.name"
                    :vendor="item.vendor"
                    :logo="item.logo"
                    :description="item.description"
                    :badges="[{ label: item.category, severity: 'neutral' }]"
                    :installed="item.status === 'installed'"
                    @select="(event: MouseEvent) => onSelect(event, item)"
                  >
                    <template #actions>
                      <Button
                        :label="item.status === 'installed' ? 'Configure' : 'Install'"
                        :aria-label="`${item.status === 'installed' ? 'Configure' : 'Install'} ${item.name}`"
                        variant="outline"
                        size="small"
                        @click="(event: MouseEvent) => onSelect(event, item)"
                      />
                    </template>
                  </IntegrationCard>
                </li>
              </ul>
            </section>
          </div>
        </Transition>
      </div>
    </div>

    <IntegrationDrawer
      v-if="selected"
      v-model:open="detailOpen"
      :integration="selected"
      :context-label="CONTEXTS[selected.context]"
      :applications="applications"
      :run="run"
      @install="install"
    />
  </div>
</template>
