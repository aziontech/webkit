<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import type { ToolCallStatus } from '@aziontech/ui/tool-call'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    type AiChatToolCallPart,
    type AiChatToolResultPart,
    toolOutputOf
  } from '@aziontech/ui/utils/ai-chat'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'

  export interface AiChatMetrics {
    /** Requests served in the window. */
    requests: number
    /** Requests per step of the window, oldest first. */
    requestsTrend: number[]
    /** Share of requests answered from the cache, in percent. */
    cacheHitRatio: number
    /** Cache hit ratio per step of the window, oldest first. */
    cacheHitRatioTrend: number[]
    /** Share of requests that failed, in percent. */
    errorRate: number
    /** Error rate per step of the window, oldest first. */
    errorRateTrend: number[]
    /** Latency at the 95th percentile, in milliseconds. */
    latency: number
    /** Latency per step of the window, oldest first. */
    latencyTrend: number[]
  }

  const props = withDefaults(
    defineProps<{
      /** The metrics tool call. */
      call: AiChatToolCallPart
      /** The result of the call, when it came as its own part. */
      result?: AiChatToolResultPart
      /** The status of the call. */
      status: ToolCallStatus
      /** Accessible name of the group of tiles. */
      ariaLabel?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { result: undefined, ariaLabel: '', labels: () => ({}) }
  )

  const DRAWN: ToolCallStatus[] = ['pending', 'streaming', 'running', 'success']

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const metrics = computed<Partial<AiChatMetrics>>(() => {
    const output = toolOutputOf<Partial<AiChatMetrics>>(props.call, props.result)
    return output && typeof output === 'object' ? output : {}
  })

  const loading = computed(() => props.status !== 'success')

  const { formatNumber } = useLocale()
  const percent = (value: number) =>
    formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
</script>

<template>
  <StatTileGroup
    v-if="DRAWN.includes(status)"
    :aria-label="ariaLabel || undefined"
  >
    <StatTile
      :label="copy.metricsRequests"
      :value="metrics.requests ?? null"
      :trend="metrics.requestsTrend ?? []"
      :loading="loading"
    />
    <StatTile
      :label="copy.metricsCacheHitRatio"
      :value="metrics.cacheHitRatio ?? null"
      :trend="metrics.cacheHitRatioTrend ?? []"
      :format-value="percent"
      unit="%"
      :loading="loading"
    />
    <StatTile
      :label="copy.metricsErrorRate"
      :value="metrics.errorRate ?? null"
      :trend="metrics.errorRateTrend ?? []"
      :format-value="percent"
      unit="%"
      inverse
      :loading="loading"
    />
    <StatTile
      :label="copy.metricsLatency"
      :value="metrics.latency ?? null"
      :trend="metrics.latencyTrend ?? []"
      unit="ms"
      :loading="loading"
    />
  </StatTileGroup>
</template>
