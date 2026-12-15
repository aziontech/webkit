<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface TableEmptyProps {
    /** A filter is on; the state then says nothing matches it and offers to clear it. */
    filtered: boolean
    /** The title when the filter matches nothing. */
    noMatch: string
    /** The title when the version holds no record yet. */
    emptyTitle: string
    /** The glyph of the no-record state. */
    icon: string
    /** The label of the button that adds the first record; empty hides it. */
    emptyActionLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<TableEmptyProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    add: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
</script>

<template>
  <EmptyState
    v-if="filtered"
    key="no-match"
    size="medium"
    icon="az az-filter-off"
    :title="noMatch"
    :description="copy.nothingMatchesFilters"
  >
    <template #actions>
      <Button
        :label="copy.clearFilters"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </EmptyState>
  <EmptyState
    v-else
    key="empty"
    size="medium"
    :icon="icon"
    :title="emptyTitle"
    :description="emptyActionLabel ? copy.addFirstRecord : copy.holdsNone"
  >
    <template #actions>
      <Button
        v-if="emptyActionLabel"
        :label="emptyActionLabel"
        icon="az az-plus"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('add', event)"
      />
    </template>
  </EmptyState>
</template>
