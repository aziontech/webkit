<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from '../lib/ticket-copy'

  export interface TicketCreationHeaderProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketCreationHeaderProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    back: [event: MouseEvent]
  }>()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const breadcrumb = computed(() => [
    { label: copy.value.breadcrumbTickets, href: '/tickets' },
    { label: copy.value.title }
  ])
</script>

<template>
  <AppHeader :aria-label="copy.headerLabel">
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        :aria-label="copy.backToTickets"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('back', event)"
      />
      <AppHeader.Brand
        href="/home"
        :aria-label="copy.brandHome"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <div class="min-w-0 max-sm:hidden">
        <Breadcrumb :items="breadcrumb" />
      </div>
    </AppHeader.Start>
    <AppHeader.Center />
    <AppHeader.End>
      <AppHeaderAccount
        name="jane.doe@example.com"
        :aria-label="copy.accountSettings"
      />
    </AppHeader.End>
  </AppHeader>
</template>
