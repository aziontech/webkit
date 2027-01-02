<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { type ResourceErrorInput, resourceErrorKind } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'
  import type { TableViewNoun } from './view-table.vue'

  export interface TableViewErrorProps {
    /** Why the list is out of reach: a 401 or 403 is the permission state, a 404 or 410 the not-found state. */
    error: ResourceErrorInput
    /** What a row is called, in the permission state. */
    noun: TableViewNoun
    /** The page title, in the not-found state. */
    title: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<TableViewErrorProps>(), { labels: () => ({}) })

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
  const kind = computed(() => resourceErrorKind(props.error))
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.permissionTitle(props.noun),
          description: copy.value.permissionDescription(props.noun)
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFoundTitle(props.title),
          description: copy.value.notFoundDescription
        }
  )
</script>

<template>
  <Card
    :padded="false"
    class="flex-1"
    data-testid="table-view-error"
    :data-type="kind"
  >
    <EmptyState
      size="medium"
      class="flex-1"
      :icon="blocked.icon"
      :title="blocked.title"
      :description="blocked.description"
    />
  </Card>
</template>
