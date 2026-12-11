<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CardList from '@aziontech/ui/card-list'
  import Pagination from '@aziontech/ui/pagination-root'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type {
    CollectionCardListProps,
    CollectionPaginationProps
  } from '@aziontech/ui/use-collection'
  import { useRouter } from 'vue-router'

  import { glyphOf } from '../blocks/view-card.frameworks'
  import { APPLICATION_STATUS, type ApplicationRow } from '../lib/application-status'
  import { applicationPath } from '../lib/applications'
  import { avatarOf } from '../lib/people'

  export interface ApplicationCardsProps {
    /** The collection's card list binding. */
    cardListProps: CollectionCardListProps<ApplicationRow>
    /** The collection's pagination binding. */
    paginationProps: CollectionPaginationProps
    /** The ids of the columns the person keeps visible; a card shows the same fields. */
    columns: string[]
    /** A request is in flight. */
    loading?: boolean
  }

  const props = withDefaults(defineProps<ApplicationCardsProps>(), { loading: false })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()

  const router = useRouter()

  const shows = (id: string) => props.columns.includes(id)

  const LABEL_CLASS = 'truncate text-label-sm text-(--text-muted)'
  const VALUE_CLASS = 'flex min-w-0 items-center'
</script>

<template>
  <CardList
    v-bind="cardListProps"
    :loading="loading"
    aria-label="Applications"
  >
    <template #header="{ item }">
      <TableCellLink
        :label="item.name"
        :to="applicationPath(item.name)"
        destination="Applications"
        :icon="glyphOf(item.framework).icon"
      />
    </template>
    <template #default="{ item }">
      <dl
        class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-x-(--spacing-sm) gap-y-(--spacing-xs)"
      >
        <template v-if="shows('status')">
          <dt :class="LABEL_CLASS">Status</dt>
          <dd :class="VALUE_CLASS">
            <StatusIndicator
              :severity="APPLICATION_STATUS[item.status].severity"
              :loading="APPLICATION_STATUS[item.status].loading"
              :label="item.status"
            />
          </dd>
        </template>
        <template v-if="shows('repository')">
          <dt :class="LABEL_CLASS">Repository</dt>
          <dd :class="VALUE_CLASS">
            <TableCellLink
              v-if="item.repository"
              key="repository"
              :label="item.repository"
              :href="`https://github.com/${item.repository}`"
              icon="az az-github"
            />
            <Button
              v-else
              key="connect"
              label="Connect Git Repository"
              variant="link"
              @click="router.push(`${applicationPath(item.name)}/build`)"
            />
          </dd>
        </template>
        <template v-if="shows('workload')">
          <dt :class="LABEL_CLASS">Workloads</dt>
          <dd :class="VALUE_CLASS">
            <TableCellLink
              v-if="item.workload"
              :label="item.workload"
              :to="`/app/workloads/${item.workload}`"
              destination="Workloads"
              icon="az az-workloads"
            />
            <span
              v-else
              class="text-(--text-muted)"
              >—</span
            >
          </dd>
        </template>
        <template v-if="shows('modifiedAt')">
          <dt :class="LABEL_CLASS">Last modified</dt>
          <dd :class="VALUE_CLASS">
            <TableCellTime
              :value="item.modifiedAt"
              :author="item.owner"
              :avatar-src="avatarOf(item.owner)"
            />
          </dd>
        </template>
      </dl>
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
