<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface SummaryModifiedProps {
    /** When it last changed, as an ISO 8601 string. */
    at: string
    /** Who changed it. */
    by: string
    /** Their photo URL; empty shows the initials. */
    byAvatar?: string
  }

  const props = withDefaults(defineProps<SummaryModifiedProps>(), { byAvatar: '' })

  const { formatRelativeTime } = useLocale()
  const ago = computed(() => (props.at ? formatRelativeTime(new Date(props.at)) : ''))
</script>

<template>
  <span class="truncate text-body-sm text-(--text-default)"> {{ ago }} by {{ by }} </span>
  <Avatar
    :src="byAvatar"
    :alt="by"
    :label="by"
    size="small"
    variant="square"
    class="shrink-0"
  />
</template>
