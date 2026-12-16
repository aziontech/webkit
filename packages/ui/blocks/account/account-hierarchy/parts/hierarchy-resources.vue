<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import ListState from '@aziontech/ui/list-state'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import type { ResourceNode } from '../hierarchy-model'
  import HierarchyResourcesTable from './hierarchy-resources-table.vue'

  export interface HierarchyResourcesProps {
    /** The prefix of the ids the section labels itself with. */
    uid: string
    /** Why the resources could not load. */
    error: string
    /** A request is in flight. */
    loading: boolean
    /** How many resources the account holds. */
    itemCount: number
    /** How many resources are selected. */
    selectedCount: number
    /** The search, trimmed and lower-cased. */
    needle: string
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyResourcesProps>(), {
    labels: () => ({})
  })

  const query = defineModel<string>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const clearSelection = () => {
    selectedKeys.value = []
  }
  const clearQuery = () => {
    query.value = ''
  }
</script>

<template>
  <section
    :aria-labelledby="`${uid}-resources`"
    class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)"
  >
    <div class="flex min-h-8 items-center justify-between gap-(--spacing-xs)">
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
      v-if="error"
      severity="danger"
    >
      {{ error }}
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
      key="card-1"
      v-else-if="!loading && !itemCount"
      :padded="false"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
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
      <Input
        v-model="query"
        :placeholder="copy.searchPlaceholder"
        :aria-label="copy.searchLabel"
        class="w-full"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>

      <Card
        key="card-3"
        v-if="needle && !visibleTree.length"
        :padded="false"
      >
        <template #default>
          <ListState
            size="medium"
            :count="visibleTree.length"
            :filtered="Boolean(needle)"
            :no-match="copy.noMatchTitle"
            :no-match-description="copy.noMatchDescription(query.trim())"
          >
            <template #no-match-actions>
              <Button
                :label="copy.clearSearch"
                variant="secondary"
                size="small"
                @click="clearQuery"
              />
            </template>
          </ListState>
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
        :labels="labels"
        @row-action="(value, row) => emit('row-action', value, row)"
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
