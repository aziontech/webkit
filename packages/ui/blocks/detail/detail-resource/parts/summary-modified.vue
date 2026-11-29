<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  export interface SummaryModifiedProps {
    /** When it last changed, as an ISO 8601 string. */
    at: string
    /** Who changed it. */
    by: string
  }

  const props = defineProps<SummaryModifiedProps>()

  const { formatRelativeTime } = useLocale()
  const ago = computed(() => (props.at ? formatRelativeTime(new Date(props.at)) : ''))
</script>

<template>
  <span class="truncate text-body-sm text-(--text-default)"> {{ ago }} by {{ by }} </span>
  <Avatar
    :alt="by"
    :label="by"
    size="small"
    variant="square"
    class="shrink-0"
  />
</template>
