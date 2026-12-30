<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'

  import SummaryFact from '../parts/summary-fact.vue'
  import SummaryFacts from '../parts/summary-facts.vue'
  import SummaryModified from '../parts/summary-modified.vue'
  import SummaryStateBand from '../parts/summary-state-band.vue'
  import SummarySubjectBand from '../parts/summary-subject-band.vue'
  import { eventsMenuItem, RESOURCE_COPY } from '../resource-copy'
  import { ethanBrooks, policyModules, sampleNow } from '../sample'

  const emit = defineEmits<{
    /** Rules was pressed. */
    'open-rules': [event: MouseEvent]
    /** An item of the policy actions menu was picked, `copy-id` or `settings`. */
    'policy-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const menu = [
    [{ value: 'copy-id', label: 'Copy ID', icon: 'az az-copy' }],
    [
      { value: 'settings', label: 'Settings', icon: 'az az-settings' },
      ...eventsMenuItem(RESOURCE_COPY, '/real-time-events?firewall=web-app&period=15m')
    ]
  ]
</script>

<template>
  <ConfigProvider
    data-block="detail/detail-resource"
    :now="sampleNow"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-box"
          label="web-app"
          href="/resources/3344556677"
          destination="Resources"
          actions-label="Policy actions"
          :menu="menu"
          @select="(event, value) => emit('policy-action', event, value)"
        >
          <template #actions>
            <Button
              label="Rules"
              variant="secondary"
              size="medium"
              icon="az az-list"
              @click="(event: MouseEvent) => emit('open-rules', event)"
            />
          </template>
        </SummarySubjectBand>

        <SummaryFacts columns="sm:grid-cols-2 lg:grid-cols-4">
          <SummaryFact
            label="Status"
            value-class=""
          >
            <StatusIndicator
              severity="success"
              label="Active"
            />
          </SummaryFact>
          <SummaryFact
            label="Environment"
            value-class=""
          >
            <Tag
              label="Production"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
          <SummaryFact
            label="Rules"
            value-class=""
          >
            <TableCellLink
              label="14 rules"
              href="/resources/3344556677/rules"
              destination="Rules"
            />
          </SummaryFact>
          <SummaryFact label="Last modified">
            <SummaryModified
              at="2026-11-04T12:00:00Z"
              :by="ethanBrooks.name"
              :by-avatar="ethanBrooks.avatar"
            />
          </SummaryFact>
          <SummaryFact
            label="Modules"
            value-class="flex-wrap gap-(--spacing-xs)"
            class="sm:col-span-2 lg:col-span-4"
          >
            <Tag
              v-for="module in policyModules"
              :key="module"
              :label="module"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
        </SummaryFacts>

        <SummaryStateBand docs="https://example.com/docs/policies">
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            Every request passes through these modules before it reaches web-app. The rules run in
            order, and the first one that refuses a request ends it.
          </p>
        </SummaryStateBand>
      </template>
    </Card>
  </ConfigProvider>
</template>
