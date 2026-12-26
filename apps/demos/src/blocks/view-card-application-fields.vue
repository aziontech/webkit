<script setup lang="ts">
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from './view-card.card-copy'
  import type { CardViewField } from './view-card.use-view-card'
  import type { CardViewApplication, CardViewApplicationStatus } from './view-card.vue'

  export interface ApplicationFieldsProps {
    /** The application the card shows. */
    item: CardViewApplication
    /** The fields to show, in order. */
    fields: CardViewField[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<ApplicationFieldsProps>(), { labels: () => ({}) })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const { formatNumber } = useLocale()

  const requestsFormat = (value: number) => formatNumber(value, { notation: 'compact' })
  const severityOf = (value: CardViewApplicationStatus): TagSeverity =>
    value === 'Active' ? 'success' : value === 'Degraded' ? 'warning' : 'neutral'
</script>

<template>
  <dl
    class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-(--spacing-sm) gap-y-(--spacing-xs)"
  >
    <template
      v-for="field in fields"
      :key="field.id"
    >
      <dt class="truncate text-label-sm text-(--text-muted)">{{ field.header }}</dt>
      <dd class="min-w-0 wrap-anywhere">
        <StatusIndicator
          v-if="field.id === 'status'"
          :label="copy.statusLabel(item.status)"
          :severity="severityOf(item.status)"
        />
        <bdi v-else-if="field.id === 'domain'">{{ item.domain }}</bdi>
        <span
          v-else-if="field.id === 'requests'"
          class="tabular-nums"
          ><bdi>{{ requestsFormat(item.requests) }}</bdi></span
        >
        <template v-else>{{ item[field.id] }}</template>
      </dd>
    </template>
  </dl>
</template>
