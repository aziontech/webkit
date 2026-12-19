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
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationCardsProps>(), {
    loading: false,
    applicationHref: undefined,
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
      <ApplicationFields
        :item="item"
        :fields="fields"
        :labels="labels"
      />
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
