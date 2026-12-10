<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'

  export interface HierarchyToolbarProps {
    /** The prefix of the ids the toolbar points at. */
    uid: string
    /** How many resources are selected. */
    selectedCount: number
    /** A refresh is in flight. */
    refreshing: boolean
    /** The details panel has something to show; false hides its toggle (a failed load). */
    detailsAvailable: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyToolbarProps>(), {
    labels: () => ({})
  })

  const detailsOpen = defineModel<boolean>('detailsOpen', { required: true })

  const emit = defineEmits<{
    move: []
    labels: []
    delete: []
    refresh: [event: MouseEvent]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
</script>

<template>
  <div
    role="group"
    :aria-label="copy.toolbarLabel"
    class="layout-section-start flex flex-wrap items-center gap-(--spacing-xs)"
  >
    <Button
      :label="copy.createGroup"
      icon="az az-folder"
      variant="outline"
      size="medium"
      href="/account/resources/new-group"
    />
    <span
      class="mx-(--spacing-2xs) h-(--size-5) w-px bg-(--border-muted)"
      aria-hidden="true"
    />
    <Button
      icon="az az-arrow-right-left"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('move')"
    >
      <span class="max-sm:sr-only">{{ copy.move }}</span>
    </Button>
    <Button
      icon="az az-tag"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('labels')"
    >
      <span class="max-sm:sr-only">{{ copy.labels }}</span>
    </Button>
    <Button
      icon="az az-trash"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('delete')"
    >
      <span class="max-sm:sr-only">{{ copy.delete }}</span>
    </Button>
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Tooltip :content="copy.refresh">
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="refreshing"
          :aria-label="copy.refreshResources"
          @click="emit('refresh', $event)"
        />
      </Tooltip>
      <Button
        v-if="detailsAvailable"
        :label="detailsOpen ? copy.hideDetails : copy.showDetails"
        :icon="detailsOpen ? 'az az-eye-off' : 'az az-eye'"
        variant="ghost"
        size="medium"
        :aria-expanded="detailsOpen"
        :aria-controls="`${uid}-details`"
        @click="detailsOpen = !detailsOpen"
      />
    </div>
  </div>
</template>
