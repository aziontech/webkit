<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import Diagram, { type DiagramName } from '../../../components/marketing/diagram/diagram.vue'

  defineOptions({ name: 'DiagramSetScene', inheritAttrs: false })

  /** One diagram of the set and the tab value that shows it. */
  export type DiagramSetSceneEntry = {
    /** Tab value that shows this diagram. */
    value: string
    /** Name of the diagram drawn while its tab is open. */
    name: DiagramName
    /** Accessible description replacing the one the diagram ships; empty keeps its own. */
    ariaLabel?: string
  }

  export interface DiagramSetSceneProps {
    /** The diagrams, one per tab; the first shows when no tab matches. */
    diagrams?: DiagramSetSceneEntry[]
    /** Value of the open tab, handed in by the band's scene slot. */
    tab?: string
  }

  const props = withDefaults(defineProps<DiagramSetSceneProps>(), {
    diagrams: () => [],
    tab: ''
  })

  const attrs = useAttrs()

  const testId = computed(() => String(attrs['data-testid'] ?? 'diagram-set-scene'))

  const entry = computed(
    () => props.diagrams.find((diagram) => diagram.value === props.tab) ?? props.diagrams[0]
  )
</script>

<template>
  <Diagram
    v-if="entry"
    :key="entry.value"
    v-bind="$attrs"
    :name="entry.name"
    :aria-label="entry.ariaLabel ?? ''"
    :data-testid="testId"
    data-slot="diagram-set-scene"
  />
</template>
