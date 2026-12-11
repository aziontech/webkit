<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import type { ResourceNode } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'
  import HierarchyResourcesTable from './account-hierarchy-hierarchy-resources-table.vue'

  export interface HierarchyResourcesProps {
    /** Why the resources could not load. */
    error: ResourceErrorInput
    /** A request is in flight. */
    loading: boolean
    /** How many resources the account holds. */
    itemCount: number
    /** A refresh is in flight while resources are on screen. */
    refreshing: boolean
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
  }

  const props = defineProps<HierarchyResourcesProps>()
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view resources",
          description: 'Ask an account owner for access to the account hierarchy.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )

  const query = defineModel<PropertyFilterQuery>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    refresh: [event: MouseEvent]
    create: [event: MouseEvent]
    'row-action': [
      event: MouseEvent | KeyboardEvent,
      value: DropdownMenuItemValue,
      row: AccountHierarchyResource
    ]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
  }>()

  const clearQuery = () => {
    query.value = { tokens: [], operation: 'and' }
  }
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
    <Alert
      v-if="error && errorKind === 'generic'"
      severity="danger"
    >
      {{ errorMessage }}
      <template #actions>
        <Button
          label="Retry"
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
          title="No resources yet"
          description="Create a workspace, then group workspaces under organizations and groups to share role bindings."
        >
          <template #actions>
            <Button
              label="Create workspace"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="emit('create', $event)"
            />
          </template>
        </EmptyState>
      </template>
    </Card>

    <template v-else>
      <div class="flex items-start gap-(--layout-group-gap)">
        <div class="flex min-w-0 grow">
          <PropertyFilter
            v-model:query="query"
            :properties="properties"
            :show-clear="filtered"
            placeholder="Filter resources"
            aria-label="Filter resources"
          />
        </div>
        <Tooltip
          content="Refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="refreshing"
            aria-label="Refresh resources"
            @click="emit('refresh', $event)"
          />
        </Tooltip>
      </div>

      <Card
        key="card-3"
        v-if="filtered && !visibleTree.length"
        :padded="false"
        class="flex-1"
      >
        <template #default>
          <EmptyState
            :heading-level="3"
            class="flex-1"
            size="small"
            icon="az az-filter-off"
            title="No matching resources"
            description="No resource matches these filters."
          >
            <template #actions>
              <Button
                label="Clear filters"
                variant="outline"
                size="small"
                @click="clearQuery"
              />
            </template>
          </EmptyState>
        </template>
      </Card>

      <HierarchyResourcesTable
        key="card-2"
        v-else
        v-model:open-keys="tableExpanded"
        :visible-tree="visibleTree"
        :current-id="currentId"
        :loading="loading"
        :compact="compact"
        @row-action="(event, value, row) => emit('row-action', event, value, row)"
        @row-click="(event, row) => emit('row-click', event, row)"
      />
    </template>
  </div>
</template>
