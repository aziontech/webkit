<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'

  export interface OutcomeActionsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<OutcomeActionsProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    edit: [event: MouseEvent]
    redeploy: [event: MouseEvent]
  }>()

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))
</script>

<template>
  <div class="flex shrink-0 items-center gap-(--spacing-xs)">
    <Button
      :label="copy.edit"
      variant="outline"
      size="small"
      @click="(event: MouseEvent) => emit('edit', event)"
    />
    <Button
      :label="copy.redeploy"
      variant="outline"
      size="small"
      icon="az az-refresh"
      @click="(event: MouseEvent) => emit('redeploy', event)"
    />
  </div>
</template>
