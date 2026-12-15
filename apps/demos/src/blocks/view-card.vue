<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { computed, ref } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import { useViewCard } from './view-card.use-view-card'
  import ApplicationCards from './view-card-application-cards.vue'
  import ApplicationTable from './view-card-application-table.vue'
  import ApplicationsNoMatch from './view-card-applications-no-match.vue'
  import ColumnsMenu from './view-card-columns-menu.vue'
  import DeleteApplicationsDialog from './view-card-delete-applications-dialog.vue'
  import ViewSettings from './view-card-view-settings.vue'

  /** How an application is serving. */
  export type CardViewApplicationStatus = 'Active' | 'Degraded' | 'Inactive'

  /** One card of the list. */
  export interface CardViewApplication {
    /** Stable key, used in the link and the selection. */
    id: string
    /** Display name; a link to the application page when `applicationHref` is set. */
    name: string
    /** How the application is serving, shown as a tag. */
    status: CardViewApplicationStatus
    /** The domain it answers on. */
    domain: string
    /** The region it runs in. */
    region: string
    /** Requests in the last 24 hours, shown in compact notation. */
    requests: number
    /** Who owns it. */
    owner: string
    /** The framework preset it builds with (`next`, `vue`, `astro`); empty draws the application glyph. */
    framework?: string
  }

  /** The page's copy; any key replaces the English default. */
  export type CardViewLabels = Partial<CardCopy>

  export interface CardViewProps {
    /** The applications to list; filtered and paged in the browser. Left out, the sample renders. */
    applications?: CardViewApplication[]
    /** A request is in flight: with no cards it is the first load, with cards a refresh. */
    loading?: boolean
    /** Why the applications could not load; a danger alert with Retry replaces the cards. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Builds the address of an application's page from its record (`/applications/${id}`); left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CardViewLabels
  }

  const props = withDefaults(defineProps<CardViewProps>(), {
    applications: undefined,
    loading: false,
    error: '',
    defaultText: '',
    applicationHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    retry: [event: MouseEvent]
    delete: [event: Event, applications: CardViewApplication[]]
  }>()

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const { collection, blocked, shownFields, view, removeSelected } = useViewCard(
    () => props,
    () => copy.value
  )
  const {
    cardListProps,
    tableProps,
    paginationProps,
    propertyFilterProps,
    preferencesProps,
    status,
    selectedItems,
    clearFilters,
    setPreferences
  } = collection

  const deleteOpen = ref(false)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const confirmDelete = (event: MouseEvent) => {
    const deleted = removeSelected()
    deleteOpen.value = false
    emit('delete', event, deleted)
  }
</script>

<template>
  <div
    data-block="view/view-card"
    class="layout-boundary flex flex-1 flex-col"
  >
    <div class="layout-column flex min-h-full flex-1 flex-col">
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
            href="https://example.com/docs/applications"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            :label="copy.createApplication"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :show-clear="loading || propertyFilterProps.totalCount > 0"
                :placeholder="copy.filterPlaceholder"
                :aria-label="copy.filterAriaLabel"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <DeleteApplicationsDialog
                v-model:open="deleteOpen"
                :selected-items="selectedItems"
                :labels="labels"
                :disabled="blocked"
                @confirm="confirmDelete"
              />
              <ColumnsMenu
                :columns="preferencesProps.columns"
                :model-value="preferencesProps.preferences.columns"
                :labels="labels"
                :disabled="blocked"
                @update:model-value="(columns) => setPreferences({ columns })"
              />
              <ViewSettings
                :preferences="preferencesProps.preferences"
                :disabled="blocked"
                :labels="labels"
                @update:preferences="setPreferences"
                @reset="setPreferences({ columns: undefined, columnWidths: undefined })"
              />
            </div>
          </header>

          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Card
            v-else-if="status === 'empty' && !loading"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-layout-grid"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.createApplication"
                    icon="az az-plus"
                    variant="primary"
                    size="medium"
                    @click="(event: MouseEvent) => emit('create', event)"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <ApplicationCards
            v-else-if="view === 'cards'"
            :card-list-props="cardListProps"
            :pagination-props="paginationProps"
            :fields="shownFields"
            :loading="loading"
            :application-href="applicationHref"
            :labels="labels"
          >
            <template #empty>
              <ApplicationsNoMatch
                :labels="labels"
                @clear="clearFilters"
              />
            </template>
          </ApplicationCards>
          <ApplicationTable
            v-else
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :application-href="applicationHref"
            :labels="labels"
          >
            <template #empty>
              <ApplicationsNoMatch
                :labels="labels"
                @clear="clearFilters"
              />
            </template>
          </ApplicationTable>
        </section>
      </section>
    </div>
  </div>
</template>
