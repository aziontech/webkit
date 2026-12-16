<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ListState from '@aziontech/ui/list-state'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface TableEmptyProps {
    /** The search term; when set, the state says nothing matches it and offers to clear it. */
    search: string
    /** The title when the search matches nothing. */
    noMatch: string
    /** The title when the version holds no record yet. */
    emptyTitle: string
    /** The glyph of the no-record state. */
    icon: string
    /** The label of the button that adds the first record. */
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
  <ListState
    v-if="search.trim()"
    key="no-match"
    size="medium"
    :count="0"
    :filtered="search.trim() !== ''"
    :no-match="noMatch"
    :no-match-description="copy.nothingMatches(search.trim())"
  >
    <template #no-match-actions>
      <Button
        :label="copy.clearSearch"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </ListState>
  <EmptyState
    v-else
    key="empty"
    size="medium"
    :icon="icon"
    :title="emptyTitle"
    :description="copy.addFirstRecord"
  >
    <template #actions>
      <Button
        :label="emptyActionLabel"
        icon="az az-plus"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('add', event)"
      />
    </template>
  </EmptyState>
</template>
