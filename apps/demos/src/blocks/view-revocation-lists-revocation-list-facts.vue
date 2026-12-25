<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import {
    countLabel,
    daysUntil,
    revocationStatus,
    STATUS_SEVERITY
  } from './view-revocation-lists.revocation-status'
  import type { RevocationListWorkload } from './view-revocation-lists.vue'

  export interface RevocationListFactsProps {
    /** The common name of the issuing certificate authority. */
    issuer: string
    /** When the issuer published the list. */
    lastUpdate: Date
    /** When the issuer publishes the next list; null when the list names no date. */
    nextUpdate: Date | null
    /** How many certificates the list revokes. */
    revokedCount: number
    /** The CRL number, in hexadecimal; empty when the list has none. */
    number?: string
    /** The workloads that check client certificates against it; left out, the row is hidden. */
    usedBy?: RevocationListWorkload[]
    /** The time the status is computed against, in milliseconds. */
    now: number
    /** Columns at full width. */
    columns?: 2 | 3
    /** The accessible name of the list. */
    label: string
    /** Skeleton values while the list loads. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevocationListFactsProps>(), {
    number: '',
    usedBy: undefined,
    columns: 2,
    loading: false,
    labels: () => ({})
  })

  const { formatDate, formatNumber } = useLocale()
  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))

  const dateTime = (date: Date) =>
    formatDate(date, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    })

  const status = computed(() => revocationStatus(props.nextUpdate, props.now))
  const statusLabel = computed(() => {
    const text = copy.value
    if (!props.nextUpdate) return text.noExpiry
    const days = daysUntil(props.nextUpdate, props.now)
    if (days < 0) return text.expiredAgo(countLabel(-days, text.dayNoun, formatNumber))
    if (status.value === 'Expiring soon')
      return days === 0
        ? text.expiresToday
        : text.expiresIn(countLabel(days, text.dayNoun, formatNumber))
    return text.statusCurrent
  })
</script>

<template>
  <KeyValueList
    :columns="columns"
    :loading="loading"
    :aria-label="label"
  >
    <KeyValueList.Item :label="copy.issuer">{{ issuer }}</KeyValueList.Item>
    <KeyValueList.Item :label="copy.revokedCertificates">{{
      countLabel(revokedCount, copy.certificateNoun, formatNumber)
    }}</KeyValueList.Item>
    <KeyValueList.Item :label="copy.lastUpdate">{{ dateTime(lastUpdate) }}</KeyValueList.Item>
    <KeyValueList.Item :label="copy.nextUpdate">
      <span v-if="nextUpdate">{{ dateTime(nextUpdate) }}</span>
      <StatusIndicator
        :severity="STATUS_SEVERITY[status]"
        :label="statusLabel"
      />
    </KeyValueList.Item>
    <KeyValueList.Item
      v-if="number || loading"
      key="number"
      :label="copy.crlNumber"
      ><span class="text-body-code-sm">{{ number }}</span></KeyValueList.Item
    >
    <KeyValueList.Item
      v-if="usedBy"
      key="used-by"
      :label="copy.usedBy"
    >
      <span
        v-if="!usedBy.length"
        class="text-(--text-muted)"
        >{{ copy.notInUse }}</span
      >
      <span
        v-else
        class="flex flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
      >
        <TableCellLink
          v-for="workload in usedBy"
          :key="workload.id"
          :label="workload.name"
          :to="`/workloads/${workload.id}`"
          :destination="copy.workloadsDestination"
        />
      </span>
    </KeyValueList.Item>
  </KeyValueList>
</template>
