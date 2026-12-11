<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'

  export interface SummaryStateBandProps {
    /** The documentation the band links to. */
    docs: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SummaryStateBandProps>(), { labels: () => ({}) })

  defineSlots<{ default(): unknown }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const STATE_BAND_CLASS =
    '@container/band flex min-h-(--size-12) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) ' +
    'py-(--spacing-xs)'
</script>

<template>
  <div :class="STATE_BAND_CLASS">
    <slot />

    <div class="w-full shrink-0 @lg/band:ms-auto @lg/band:w-fit">
      <Button
        class="w-full"
        :label="copy.documentation"
        :aria-label="copy.documentationNewTab"
        variant="outline"
        size="medium"
        icon="az az-book"
        :href="docs"
        target="_blank"
      />
    </div>
  </div>
</template>
