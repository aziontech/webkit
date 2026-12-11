<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './create-ticket.ticket-copy'

  export interface TicketLoadingBandsProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketLoadingBandsProps>(), { labels: () => ({}) })

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex flex-col gap-(--layout-section-gap)"
    role="status"
    :aria-label="copy.loading"
  >
    <Card
      v-for="band in 3"
      :key="band"
    >
      <div class="flex flex-col gap-(--spacing-md)">
        <div
          v-for="row in 2"
          :key="row"
          class="flex flex-col gap-(--spacing-xs)"
        >
          <Skeleton
            width="var(--size-24)"
            height="var(--size-3)"
          />
          <Skeleton height="var(--size-10)" />
        </div>
      </div>
    </Card>
  </div>
</template>
