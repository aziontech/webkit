<script setup lang="ts">
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'

  export interface ApplicationActionsProps {
    /** The application the menu acts on, read in the menu's accessible name. */
    name: string
    /** The address of the application's page; empty hides View details. */
    href?: string
    /** Address of the Events page filtered to this application; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this application; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationActionsProps>(), {
    href: '',
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const items = computed<DropdownMenuItemData[]>(() =>
    props.href
      ? [{ value: 'view', label: copy.value.viewDetails, icon: 'az az-eye', href: props.href }]
      : []
  )
</script>

<template>
  <ResourceActions
    :name="name"
    :items="items"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
  />
</template>
