<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import ListState from '@aziontech/ui/list-state'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './account-hierarchy.hierarchy-copy'
  import type { ResourceNode } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'
  import HierarchyResourcesTable from './account-hierarchy-hierarchy-resources-table.vue'

  export interface HierarchyResourcesProps {
    /** The prefix of the ids the section labels itself with. */
    uid: string
    /** Why the resources could not load. */
    error: ResourceErrorInput
    /** A request is in flight. */
    loading: boolean
    /** How many resources the account holds. */
    itemCount: number
    /** How many resources are selected. */
    selectedCount: number
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The filter holds at least one token. */
    filtered: boolean
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** The inspector sits beside the table, so the table drops the columns it shows. */
    compact: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyResourcesProps>(), {
    labels: () => ({})
  })
  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle,
          description: copy.value.permissionDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle,
          description: copy.value.notFoundDescription
        }
  )

  const query = defineModel<PropertyFilterQuery>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
  }>()

  const clearSelection = () => {
    selectedKeys.value = []
  }
  const clearQuery = () => {
    query.value = { tokens: [], operation: 'and' }
  }
</script>

<template>
  <section
    :aria-labelledby="`${uid}-resources`"
    class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)"
  >
    <div class="flex min-h-(--height-control-md) items-center justify-between gap-(--spacing-xs)">
      <h2
        :id="`${uid}-resources`"
        class="text-title-sm text-(--text-default)"
      >
        {{ copy.resources }}
      </h2>
      <Button
        v-if="selectedCount"
        :label="copy.clearSelection"
        variant="ghost"
        size="small"
        @click="clearSelection"
      />
    </div>

    <Alert
      v-if="error && errorKind === 'generic'"
      severity="danger"
    >
      {{ errorMessage }}
      <template #actions>
        <Button
          :label="copy.retry"
          variant="secondary"
          size="small"
          @click="emit('retry', $event)"
        />
      </template>
    </Alert>
    <Card
      key="blocked"
      v-else-if="error"
      :padded="false"
      data-testid="account-hierarchy__blocked"
      :data-type="errorKind"
    >
      <EmptyState
        size="medium"
        :icon="errorState.icon"
        :title="errorState.title"
        :description="errorState.description"
      />
    </Card>

    <Card
      key="card-1"
      v-else-if="!loading && !itemCount"
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          class="flex-1"
          size="medium"
          icon="az az-sitemap"
          :title="copy.emptyTitle"
          :description="copy.emptyDescription"
        >
          <template #actions>
            <Button
              :label="copy.createWorkspace"
              icon="az az-plus"
              variant="secondary"
              size="small"
              href="/account/resources/new"
            />
          </template>
        </EmptyState>
      </template>
    </Card>

    <template v-else>
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        :placeholder="copy.filterPlaceholder"
        :aria-label="copy.filterLabel"
      />

      <Card
        key="card-3"
        v-if="filtered && !visibleTree.length"
        :padded="false"
        class="flex-1"
      >
        <template #default>
          <div class="flex flex-1 flex-col justify-center">
            <ListState
              :heading-level="3"
              size="medium"
              :count="visibleTree.length"
              :filtered="filtered"
              :no-match="copy.noMatchTitle"
              :no-match-description="copy.noMatchDescription"
            >
              <template #no-match-actions>
                <Button
                  :label="copy.clearFilters"
                  variant="secondary"
                  size="small"
                  @click="clearQuery"
                />
              </template>
            </ListState>
          </div>
        </template>
      </Card>

      <HierarchyResourcesTable
        key="card-2"
        v-else
        v-model:open-keys="tableExpanded"
        v-model:selected-keys="selectedKeys"
        :visible-tree="visibleTree"
        :current-id="currentId"
        :loading="loading"
        :labelledby="`${uid}-resources`"
        :compact="compact"
        :labels="labels"
        @row-action="(value, row) => emit('row-action', value, row)"
        @row-click="(event, row) => emit('row-click', event, row)"
      />
    </template>

    <Link
      v-if="!error"
      :label="copy.pendingDeletion"
      size="medium"
      href="/account/resources/pending-deletion"
      class="self-start"
    />
  </section>
</template>
