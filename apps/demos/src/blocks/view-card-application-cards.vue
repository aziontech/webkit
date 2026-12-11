<script setup lang="ts">
  import CardList from '@aziontech/ui/card-list'
  import Pagination from '@aziontech/ui/pagination-root'
  import type {
    CollectionCardListProps,
    CollectionPaginationProps
  } from '@aziontech/ui/use-collection'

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
  }

  withDefaults(defineProps<ApplicationCardsProps>(), {
    loading: false,
    applicationHref: undefined
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()
</script>

<template>
  <CardList
    v-bind="cardListProps"
    :loading="loading"
    aria-label="Applications"
  >
    <template #header="{ item }">
      <ApplicationName
        :name="item.name"
        :framework="item.framework"
        :href="applicationHref?.(item)"
        framed
      />
    </template>
    <template #default="{ item }">
      <ApplicationFields
        :item="item"
        :fields="fields"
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
