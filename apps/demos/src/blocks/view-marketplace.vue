<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import IntegrationCard from '@aziontech/ui/integration-card'
  import ListState from '@aziontech/ui/list-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'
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
    /** Has a settings page at the Configure link; false hides Configure in the drawer. Defaults to true. */
    configurable?: boolean
  }

  /** What an install sends. */
  export interface MarketplaceInstall {
    /** The integration to install. */
    integration: MarketplaceIntegration
    /** The application to install it on. */
    application: string
  }

  /** The page's copy; any key replaces the English default. */
  export type MarketplaceLabels = Partial<MarketplaceCopy>

  export interface MarketplaceProps {
    /** The catalog; filtered in the browser. Left out, the sample renders. */
    integrations?: MarketplaceIntegration[]
    /** The applications an integration can be installed on. Left out, the sample renders. */
    applications?: string[]
    /** The catalog is loading: the search disables and skeleton tiles hold the grid. */
    loading?: boolean
    /** Why the catalog could not load; a danger alert with Try again replaces the catalog. */
    loadError?: string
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
    /** The details page of an integration, linked from its drawer as View details; left out or empty, the link is not shown. */
    detailsHref?: (integration: MarketplaceIntegration) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: MarketplaceLabels
  }

  const props = withDefaults(defineProps<MarketplaceProps>(), {
    integrations: undefined,
    applications: undefined,
    loading: false,
    loadError: '',
    installing: false,
    error: '',
    installedApplication: '',
    defaultText: '',
    defaultApplication: '',
    detailsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent, integration: MarketplaceIntegration]
    install: [event: Event, payload: MarketplaceInstall]
    'open-application': [event: MouseEvent, payload: MarketplaceInstall]
    retry: [event: MouseEvent]
  }>()

  const activeKey = defineModel<string>('activeKey', { default: '' })

  defineSlots<{
    /** The catalog's page header; left out, the block's own title, description and Documentation link. */
    header(): unknown
  }>()

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const contexts = computed<Record<MarketplaceContext, string>>(() => ({
    application: copy.value.contextApplication,
    firewall: copy.value.contextFirewall
  }))

  const source = computed<MarketplaceIntegration[]>(
    () => props.integrations ?? (props.loading || props.loadError ? [] : sampleIntegrations)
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
    { key: 'name', label: copy.value.propertyName },
    {
      key: 'vendor',
      label: copy.value.propertyPublisher,
      options: unique('vendor').map((value) => ({ value }))
    },
    {
      key: 'category',
      label: copy.value.propertyCategory,
      options: unique('category').map((value) => ({ value }))
    },
    {
      key: 'context',
      label: copy.value.propertyContext,
      options: Object.entries(contexts.value).map(([value, label]) => ({ value, label }))
    },
    {
      key: 'status',
      label: copy.value.propertyStatus,
      options: [
        { value: 'installed', label: copy.value.statusInstalled },
        { value: 'available', label: copy.value.statusAvailable }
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
  const showFeatured = computed(() => !filtersActive.value && featured.value.length > 0)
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
    onInstall: (event, payload) => emit('install', event, payload),
    onOpenApplication: (event, payload) => emit('open-application', event, payload),
    copy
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
  <div
    data-block="view/view-marketplace"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <slot name="header">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <Button
              :label="copy.documentation"
              :aria-label="copy.documentationAriaLabel"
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
            :aria-label="copy.loadingAriaLabel"
          >
            <PropertyFilter
              v-bind="propertyFilterProps"
              :placeholder="copy.searchPlaceholder"
              :aria-label="copy.searchAriaLabel"
              disabled
            />
            <IntegrationTilesLoading />
          </section>
          <div
            v-else-if="loadError"
            class="pt-(--layout-group-gap)"
          >
            <Alert
              severity="danger"
              :label="loadError"
              :action-label="copy.retry"
              @action="(event: MouseEvent) => emit('retry', event)"
            />
          </div>
          <EmptyState
            v-else-if="catalog.length === 0"
            class="mt-(--layout-group-gap) flex-1"
            size="medium"
            icon="az az-marketplace"
            :title="copy.emptyTitle"
            :description="copy.emptyDescription"
          >
            <template #actions>
              <Button
                :label="copy.documentation"
                :aria-label="copy.documentationAriaLabel"
                icon="az az-book"
                variant="outline"
                size="small"
                href="https://example.com/docs/marketplace"
                target="_blank"
              />
            </template>
          </EmptyState>
          <div
            v-else
            class="flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pt-(--layout-group-gap)"
          >
            <FeaturedIntegrations
              v-if="showFeatured"
              :items="featured"
              :context-labels="contexts"
              :labels="labels"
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
                {{
                  showFeatured && gridItems.length ? copy.moreIntegrations : copy.allIntegrations
                }}
              </h2>
              <PropertyFilter
                v-bind="propertyFilterProps"
                :placeholder="copy.searchPlaceholder"
                :aria-label="copy.searchAriaLabel"
              />

              <div
                v-if="status === 'no-match'"
                class="flex flex-1 flex-col justify-center"
              >
                <ListState
                  class="flex-1"
                  size="medium"
                  :heading-level="3"
                  :count="gridItems.length"
                  :filtered="filtersActive"
                  :no-match="copy.noMatchTitle"
                  :no-match-description="copy.noMatchDescription"
                >
                  <template #no-match-actions>
                    <Button
                      :label="copy.clearFilters"
                      variant="secondary"
                      size="small"
                      @click="clearFilters"
                    />
                  </template>
                </ListState>
              </div>

              <ul
                v-else-if="gridItems.length"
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
                        :label="item.status === 'installed' ? copy.configure : copy.install"
                        :aria-label="
                          copy.tileActionAriaLabel(
                            item.status === 'installed' ? copy.configure : copy.install,
                            item.name
                          )
                        "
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
      :context-label="contexts[selected.context]"
      :labels="labels"
      :applications="applications"
      :details-href="detailsHref?.(selected)"
      :run="run"
      :blocked="installing && run.state !== 'running'"
      @install="install"
    />
  </div>
</template>
