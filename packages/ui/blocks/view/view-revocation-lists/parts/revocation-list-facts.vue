<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    countLabel,
    daysUntil,
    revocationStatus,
    STATUS_SEVERITY
  } from '../lib/revocation-status'
  import type { RevocationListWorkload } from '../view-revocation-lists.vue'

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
  }

  const props = withDefaults(defineProps<RevocationListFactsProps>(), {
    number: '',
    usedBy: undefined,
    columns: 2,
    loading: false
  })

  const { formatDate, formatNumber } = useLocale()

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
    if (!props.nextUpdate) return 'No expiry'
    const days = daysUntil(props.nextUpdate, props.now)
    if (days < 0) return `Expired ${countLabel(-days, 'day', 'days', formatNumber)} ago`
    if (status.value === 'Expiring soon')
      return days === 0
        ? 'Expires today'
        : `Expires in ${countLabel(days, 'day', 'days', formatNumber)}`
    return 'Current'
  })
</script>

<template>
  <KeyValueList
    :columns="columns"
    :loading="loading"
    :aria-label="label"
  >
    <KeyValueList.Item label="Issuer">{{ issuer }}</KeyValueList.Item>
    <KeyValueList.Item label="Revoked certificates">{{
      countLabel(revokedCount, 'certificate', 'certificates', formatNumber)
    }}</KeyValueList.Item>
    <KeyValueList.Item label="Last update">{{ dateTime(lastUpdate) }}</KeyValueList.Item>
    <KeyValueList.Item label="Next update">
      <span v-if="nextUpdate">{{ dateTime(nextUpdate) }}</span>
      <StatusIndicator
        :severity="STATUS_SEVERITY[status]"
        :label="statusLabel"
      />
    </KeyValueList.Item>
    <KeyValueList.Item
      v-if="number"
      key="number"
      label="CRL number"
      ><span class="text-body-code-sm">{{ number }}</span></KeyValueList.Item
    >
    <KeyValueList.Item
      v-if="usedBy"
      key="used-by"
      label="Used by"
    >
      <span
        v-if="!usedBy.length"
        class="text-(--text-muted)"
        >Not in use</span
      >
      <span
        v-else
        class="flex flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
      >
        <Link
          v-for="workload in usedBy"
          :key="workload.id"
          :label="workload.name"
          :href="`/workloads/${workload.id}`"
          size="small"
        />
      </span>
    </KeyValueList.Item>
  </KeyValueList>
</template>
