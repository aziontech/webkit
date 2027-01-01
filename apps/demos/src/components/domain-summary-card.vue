<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Timestamp from '@aziontech/ui/timestamp'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import SummaryFact from '../blocks/detail-resource-summary-fact.vue'
  import SummaryFacts from '../blocks/detail-resource-summary-facts.vue'
  import SummaryStateBand from '../blocks/detail-resource-summary-state-band.vue'
  import SummarySubjectBand from '../blocks/detail-resource-summary-subject-band.vue'
  import type { DomainRecord, DomainStatus } from '../lib/domains'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { avatarOf } from '../lib/people'

  export interface DomainSummaryCardProps {
    /** The domain the card sums up. */
    record: DomainRecord
  }

  defineProps<DomainSummaryCardProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{ default(): unknown }>()

  const { formatRelativeTime } = useLocale()

  const SEVERITY: Record<DomainStatus, StatusIndicatorSeverity> = {
    Active: 'success',
    Pending: 'warning',
    Inactive: 'neutral'
  }

  const menu = computed(() => [
    [
      { value: 'copy-domain', label: 'Copy domain', icon: 'az az-copy' },
      { value: 'copy-id', label: 'Copy domain ID', icon: 'az az-copy' }
    ],
    [
      {
        value: 'delete',
        label: 'Delete domain',
        icon: 'az az-trash',
        severity: 'danger' as const
      }
    ]
  ])
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-domains"
        :label="record.domain"
        :href="`https://${record.domain}`"
        :destination="`${record.domain} in a new tab`"
        :visit="record.status === 'Active' ? `https://${record.domain}` : ''"
        actions-label="Domain actions"
        :menu="menu"
        :logs-href="eventsOf('host', record.domain)"
        :metrics-href="metricsOf('host', record.domain)"
        @select="(event, value) => emit('action', event, value)"
      />

      <SummaryFacts>
        <SummaryFact
          label="Status"
          value-class=""
          class="lg:col-span-2"
        >
          <!-- azion-ui-migrate-ok -->
          <StatusIndicator
            :severity="SEVERITY[record.status]"
            :label="record.status"
          />
        </SummaryFact>

        <SummaryFact
          label="Workload"
          empty="Not attached"
          class="lg:col-span-2"
        >
          <TableCellLink
            v-if="record.workload"
            :label="record.workload"
            :to="`/console/workloads/${record.workload}`"
            destination="Workloads"
            icon="az az-workloads"
          />
        </SummaryFact>

        <SummaryFact
          label="Certificate"
          empty="None"
          class="lg:col-span-2"
        >
          <template v-if="record.certificate">
            <OutcomeIcon
              severity="success"
              size="small"
              aria-label="Verified"
            />
            <span class="min-w-0 text-body-sm text-(--text-default)">
              {{ record.certificate }}
            </span>
          </template>
        </SummaryFact>

        <SummaryFact
          label="Domain ID"
          class="lg:col-span-2"
        >
          <span class="flex min-w-0 text-body-sm text-(--text-default)">
            <CopyText
              :value="record.id"
              aria-label="Copy domain ID"
              size="small"
              :bordered="false"
            />
          </span>
        </SummaryFact>

        <SummaryFact
          label="Created"
          class="lg:col-span-2"
        >
          <span
            data-testid="resource-detail__created"
            class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
          >
            <Avatar
              :src="avatarOf(record.owner)"
              :alt="record.owner"
              :label="record.owner"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="min-w-0 text-(--text-default)"
              >{{ record.owner }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="record.createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>

        <SummaryFact
          label="Last modified"
          class="lg:col-span-2"
        >
          <span class="min-w-0 text-body-sm text-(--text-default)">
            {{ formatRelativeTime(record.modifiedAt) }}
          </span>
        </SummaryFact>

        <SummaryFact
          label="Name"
          empty="None"
          class="lg:col-span-2"
        >
          <span
            v-if="record.name"
            class="min-w-0 text-body-sm text-(--text-default)"
            >{{ record.name }}</span
          >
        </SummaryFact>

        <SummaryFact
          label="DNSSEC"
          class="lg:col-span-2"
        >
          <span class="text-body-sm text-(--text-default)">{{ record.dnssec ? 'On' : 'Off' }}</span>
        </SummaryFact>

        <SummaryFact
          label="Tags"
          empty="None"
          class="lg:col-span-2"
        >
          <span
            v-if="record.tags.length"
            class="min-w-0 text-body-sm text-(--text-default)"
            >{{ record.tags.join(', ') }}</span
          >
        </SummaryFact>
      </SummaryFacts>

      <SummaryStateBand docs="https://example.com/docs/domains">
        <slot />
      </SummaryStateBand>
    </template>
  </Card>
</template>
