<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'

  export interface HierarchyToolbarProps {
    /** The prefix of the ids the toolbar points at. */
    uid: string
    /** A refresh is in flight. */
    refreshing: boolean
    /** The inspector has something to show: a selection, and a list that loaded. */
    detailsAvailable: boolean
  }

  defineProps<HierarchyToolbarProps>()

  const detailsOpen = defineModel<boolean>('detailsOpen', { required: true })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()
</script>

<template>
  <div
    role="group"
    aria-label="Resource actions"
    class="layout-section-start flex flex-wrap items-center gap-(--spacing-xs)"
  >
    <Button
      label="Create group"
      icon="az az-plus"
      variant="outline"
      size="medium"
      href="/account/resources/new-group"
    />
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Tooltip content="Refresh">
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="refreshing"
          aria-label="Refresh resources"
          @click="emit('refresh', $event)"
        />
      </Tooltip>
      <Button
        v-if="detailsAvailable"
        :label="detailsOpen ? 'Hide details' : 'Show details'"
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
