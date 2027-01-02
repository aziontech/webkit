<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { BILLING_COPY, type BillingCopy } from './account-billing.billing-copy'
  import { formatUpdatedAt } from './account-billing.billing-format'

  const props = withDefaults(
    defineProps<{
      /** When the data was fetched; left out while it loads or could not load. */
      updatedAt?: Date
      /** The data is loading, so Refresh spins. */
      loading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<BillingCopy>
    }>(),
    { updatedAt: undefined, loading: false, labels: () => ({}) }
  )

  const emit = defineEmits<{ refresh: [event: MouseEvent] }>()

  const copy = computed<BillingCopy>(() => ({ ...BILLING_COPY, ...props.labels }))

  const { formatDate } = useLocale()
</script>

<template>
  <PageHeader
    :title="copy.title"
    :description="copy.description"
  >
    <template #actions>
      <div class="flex items-center justify-between gap-(--spacing-sm)">
        <span
          v-if="updatedAt"
          class="text-body-sm text-(--text-muted)"
          >{{ copy.updatedAt(formatUpdatedAt(formatDate, updatedAt)) }}</span
        >
        <Tooltip
          :content="copy.refresh"
          class="shrink-0"
        >
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :loading="loading"
            :aria-label="copy.refreshAriaLabel"
            @click="emit('refresh', $event)"
          />
        </Tooltip>
      </div>
      <Button
        :label="copy.documentation"
        :aria-label="copy.documentationAriaLabel"
        icon="az az-book"
        variant="outline"
        size="medium"
        href="https://example.com/docs/billing"
        target="_blank"
      />
    </template>
  </PageHeader>
</template>
