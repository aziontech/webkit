<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import type { DetailTicketRequester } from './detail-ticket.vue'

  export interface TicketRequesterProps {
    /** The customer who asked; absent while the ticket loads. */
    requester?: DetailTicketRequester
    /** The ticket is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketRequesterProps>(), {
    requester: undefined,
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    open: [event: MouseEvent, requester: DetailTicketRequester]
  }>()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const others = computed(() => {
    const count = props.requester?.otherTickets ?? 0
    return count ? copy.value.otherTickets(count) : copy.value.noOtherTickets
  })
</script>

<template>
  <Card :title="copy.requesterTitle">
    <div
      v-if="!requester && loading"
      class="flex items-center gap-(--spacing-sm)"
      aria-hidden="true"
    >
      <Skeleton
        width="2rem"
        height="2rem"
      />
      <div class="flex grow flex-col gap-(--spacing-2xs)">
        <Skeleton width="60%" />
        <Skeleton width="80%" />
      </div>
    </div>
    <div
      v-else-if="requester"
      class="flex min-w-0 flex-col gap-(--spacing-sm)"
    >
      <div class="flex min-w-0 items-center gap-(--spacing-sm)">
        <Avatar
          :src="requester.avatar"
          :alt="requester.name"
          :label="requester.name"
          size="medium"
          aria-hidden="true"
          class="shrink-0"
        />
        <div class="flex min-w-0 flex-col">
          <bdi class="truncate text-label-md text-(--text-default)">{{ requester.name }}</bdi>
          <span
            class="truncate text-body-sm text-(--text-muted)"
            dir="ltr"
            >{{ requester.email }}</span
          >
        </div>
      </div>
      <p class="flex flex-wrap gap-x-(--spacing-sm) text-body-sm text-(--text-muted)">
        <bdi>{{ requester.organization }}</bdi>
        <span>{{ others }}</span>
      </p>
      <Link
        v-if="requester.profileHref"
        :label="copy.viewProfile"
        :href="requester.profileHref"
        size="small"
        class="self-start"
        @click="(event: MouseEvent) => emit('open', event, requester!)"
      />
      <Button
        v-else
        :label="copy.viewProfile"
        variant="link"
        size="small"
        class="self-start"
        @click="(event: MouseEvent) => emit('open', event, requester!)"
      />
    </div>
  </Card>
</template>
