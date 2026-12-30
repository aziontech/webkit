<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Timestamp from '@aziontech/ui/timestamp'

  export interface SummaryCreatedProps {
    /** Who created it. */
    by: string
    /** Their photo URL; empty shows the initials. */
    byAvatar?: string
    /** When it was created, as an ISO 8601 string or a Date. */
    at: string | Date
  }

  withDefaults(defineProps<SummaryCreatedProps>(), { byAvatar: '' })
</script>

<template>
  <span
    data-testid="resource-detail__created"
    class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
  >
    <Avatar
      :src="byAvatar"
      :alt="by"
      :label="by"
      size="small"
      variant="square"
      class="shrink-0"
    />
    <span class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-xs)">
      <span
        dir="auto"
        class="min-w-0 wrap-anywhere text-(--text-default)"
        >{{ by }}</span
      >
      <span class="shrink-0 text-(--text-muted)">
        <Timestamp
          :value="at"
          format="relative"
        />
      </span>
    </span>
  </span>
</template>
