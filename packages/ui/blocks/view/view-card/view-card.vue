<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CardList from '@aziontech/ui/card-list'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Pagination from '@aziontech/ui/pagination-root'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { ref } from 'vue'

  import ApplicationFields from './parts/application-fields.vue'
  import DeleteApplicationsDialog from './parts/delete-applications-dialog.vue'
  import { useViewCard } from './use-view-card'

  /** How an application is serving. */
  export type CardViewApplicationStatus = 'Active' | 'Degraded' | 'Inactive'

  /** One card of the list. */
  export interface CardViewApplication {
    /** Stable key, used in the link and the selection. */
    id: string
    /** Display name, linked to the application page. */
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
  }

  export interface CardViewProps {
    /** The applications to list; filtered and paged in the browser. Left out, the sample renders. */
    applications?: CardViewApplication[]
    /** A request is in flight: with no cards it is the first load, with cards a refresh. */
    loading?: boolean
    /** Why the applications could not load; a danger alert with Retry replaces the cards. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
  }

  const props = withDefaults(defineProps<CardViewProps>(), {
    applications: undefined,
    loading: false,
    error: '',
    defaultText: ''
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    retry: [event: MouseEvent]
    delete: [event: Event, applications: CardViewApplication[]]
  }>()

  const { collection, blocked, shownFields, removeSelected } = useViewCard(() => props)
  const {
    cardListProps,
    paginationProps,
    propertyFilterProps,
    preferencesProps,
    status,
    totalCount,
    selectedItems,
    clearFilters
  } = collection

  const deleteOpen = ref(false)

  const confirmDelete = (event: MouseEvent) => {
    const deleted = removeSelected()
    deleteOpen.value = false
    emit('delete', event, deleted)
  }
</script>

<template>
  <div
    data-block="view/view-card"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        title="Applications"
        description="View and manage your applications."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/applications"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            label="Create application"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :show-clear="loading || propertyFilterProps.totalCount > 0"
                placeholder="Filter applications"
                aria-label="Filter applications"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <DeleteApplicationsDialog
                v-model:open="deleteOpen"
                :selected-items="selectedItems"
                :disabled="blocked"
                @confirm="confirmDelete"
              />
              <CollectionPreferences
                v-bind="preferencesProps"
                title="Card preferences"
                :sections="['page-size', 'columns']"
                :disabled="blocked"
              />
            </div>
          </header>

          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            action-label="Retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Card
            v-else-if="status === 'empty' && !loading"
            :padded="false"
          >
            <template #default>
              <EmptyState
                size="medium"
                icon="az az-layout-grid"
                title="No applications yet"
                description="Create an application to start serving traffic."
              >
                <template #actions>
                  <Button
                    label="Create application"
                    icon="az az-plus"
                    variant="primary"
                    size="medium"
                    @click="(event: MouseEvent) => emit('create', event)"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <template v-else>
            <CardList
              v-bind="cardListProps"
              :loading="loading"
              aria-label="Applications"
            >
              <template #header="{ item }">
                <Link
                  :label="item.name"
                  :href="`/applications/${item.id}`"
                  class="min-w-0"
                />
              </template>
              <template #default="{ item }">
                <ApplicationFields
                  :item="item"
                  :fields="shownFields"
                />
              </template>
              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  title="No matching applications"
                  description="No application matches these filters."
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
              </template>
            </CardList>
            <Pagination
              v-if="totalCount > 0"
              v-bind="paginationProps"
            />
          </template>
        </section>
      </section>
    </div>
  </div>
</template>
