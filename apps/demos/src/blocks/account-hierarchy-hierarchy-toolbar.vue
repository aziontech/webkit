<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './account-hierarchy.hierarchy-copy'

  export interface HierarchyToolbarProps {
    /** The prefix of the ids the toolbar points at. */
    uid: string
    /** A refresh is in flight. */
    refreshing: boolean
    /** The inspector has something to show: a selection, and a list that loaded. */
    detailsAvailable: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyToolbarProps>(), {
    labels: () => ({})
  })

  const detailsOpen = defineModel<boolean>('detailsOpen', { required: true })

  const emit = defineEmits<{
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
      icon="az az-plus"
      variant="outline"
      size="medium"
      href="/account/resources/new-group"
    />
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
        :id="`${uid}-details-toggle`"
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
