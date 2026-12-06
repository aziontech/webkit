<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import type { ResourceNode } from '../hierarchy-model'
  import HierarchyResourcesTable from './hierarchy-resources-table.vue'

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
    /** The search, trimmed and lower-cased. */
    needle: string
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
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

  const query = defineModel<string>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
  }>()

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
        Resources
      </h2>
      <Button
        v-if="selectedCount"
        label="Clear selection"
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
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          size="medium"
          icon="az az-sitemap"
          title="No resources yet"
          description="Create a workspace, then group workspaces under organizations and groups to share role bindings."
        >
          <template #actions>
            <Button
              label="Create workspace"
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
        placeholder="Search by name, ID, type or label"
        aria-label="Search resources"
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
          <EmptyState
            :heading-level="3"
            size="small"
            icon="az az-search"
            title="No matching resources"
            :description="`No resource matches “${query.trim()}”.`"
          >
            <template #actions>
              <Button
                label="Clear search"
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
        v-model:selected-keys="selectedKeys"
        :visible-tree="visibleTree"
        :current-id="currentId"
        :loading="loading"
        :labelledby="`${uid}-resources`"
        @row-action="(value, row) => emit('row-action', value, row)"
      />
    </template>

    <Link
      v-if="!error"
      label="Resources pending deletion"
      size="medium"
      href="/account/resources/pending-deletion"
      class="self-start"
    />
  </section>
</template>
