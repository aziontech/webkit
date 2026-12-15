<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface SummaryModifiedProps {
    /** When it last changed, as an ISO 8601 string. */
    at: string
    /** Who changed it. */
    by: string
    /** Their photo URL; empty shows the initials. */
    byAvatar?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SummaryModifiedProps>(), {
    byAvatar: '',
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const { formatRelativeTime } = useLocale()
  const ago = computed(() => (props.at ? formatRelativeTime(new Date(props.at)) : ''))
</script>

<template>
  <span class="truncate text-body-sm text-(--text-default)"> {{ copy.byline(ago, by) }} </span>
  <Avatar
    :src="byAvatar"
    :alt="by"
    :label="by"
    size="small"
    variant="square"
    class="shrink-0"
  />
</template>
