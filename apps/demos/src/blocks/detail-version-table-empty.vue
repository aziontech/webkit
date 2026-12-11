<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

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
  }

  defineProps<TableEmptyProps>()

  const emit = defineEmits<{
    clear: [event: MouseEvent]
    add: [event: MouseEvent]
  }>()
</script>

<template>
  <EmptyState
    v-if="filtered"
    key="no-match"
    size="medium"
    icon="az az-filter-off"
    :title="noMatch"
    description="Nothing matches these filters."
  >
    <template #actions>
      <Button
        label="Clear filters"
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
    :description="
      emptyActionLabel ? 'Add the first one to this version.' : 'This version holds none.'
    "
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
