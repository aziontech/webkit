<script setup lang="ts">
  import CardList from '@aziontech/ui/card-list'
  import Pagination from '@aziontech/ui/pagination-root'
  import type {
    CollectionCardListProps,
    CollectionPaginationProps
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import type { CardViewField } from './view-card.use-view-card'
  import type { CardViewApplication } from './view-card.vue'
  import ApplicationActions from './view-card-application-actions.vue'
  import ApplicationFields from './view-card-application-fields.vue'
  import ApplicationName from './view-card-application-name.vue'

  export interface ApplicationCardsProps {
    /** The collection's card list binding. */
    cardListProps: CollectionCardListProps<CardViewApplication>
    /** The collection's pagination binding. */
    paginationProps: CollectionPaginationProps
    /** The fields every card shows, in order. */
    fields: CardViewField[]
    /** A request is in flight. */
    loading?: boolean
    /** Builds the address of an application's page; left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
    /** Builds the address of the Events page filtered to one application; left out, the row menu has no View logs. */
    logsHref?: (application: CardViewApplication) => string
    /** Builds the address of the Metrics page filtered to one application; left out, the row menu has no View metrics. */
    metricsHref?: (application: CardViewApplication) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationCardsProps>(), {
    loading: false,
    applicationHref: undefined,
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))
</script>

<template>
  <CardList
    v-bind="cardListProps"
    :loading="loading"
    :loading-fields="fields.length"
    :aria-label="copy.listAriaLabel"
  >
    <template #header="{ item }">
      <ApplicationName
        :name="item.name"
        :framework="item.framework"
        :framework-label="copy.frameworkName(item.framework ?? '')"
        :href="applicationHref?.(item)"
        framed
      />
    </template>
    <template #default="{ item }">
      <div class="flex min-w-0 items-end gap-(--spacing-sm)">
        <ApplicationFields
          class="min-w-0 flex-1"
          :item="item"
          :fields="fields"
          :labels="labels"
        />
        <ApplicationActions
          v-if="logsHref || metricsHref"
          class="shrink-0"
          :name="item.name"
          :href="applicationHref?.(item)"
          :logs-href="logsHref?.(item)"
          :metrics-href="metricsHref?.(item)"
          :labels="labels"
        />
      </div>
    </template>
    <template #empty>
      <slot name="empty" />
    </template>
  </CardList>
  <Pagination
    v-if="paginationProps.total > 0"
    v-bind="paginationProps"
  />
</template>
