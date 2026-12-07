<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import type { ToolCallStatus } from '@aziontech/ui/tool-call'
  import type { AiChatToolCallPart, AiChatToolResultPart } from '@aziontech/ui/utils/ai-chat'
  import { computed } from 'vue'

  import type { AssistantMetrics } from '../lib/assistant-model'

  const props = defineProps<{
    call: AiChatToolCallPart
    result?: AiChatToolResultPart
    status: ToolCallStatus
  }>()

  const DRAWN: ToolCallStatus[] = ['pending', 'streaming', 'running', 'success']

  const metrics = computed<Partial<AssistantMetrics>>(() => {
    if (props.call.output && typeof props.call.output === 'object')
      return props.call.output as AssistantMetrics
    if (typeof props.result?.content !== 'string') return {}
    try {
      return JSON.parse(props.result.content) as AssistantMetrics
    } catch {
      return {}
    }
  })

  const loading = computed(() => props.status !== 'success')

  const percent = (value: number) => `${value.toFixed(1)}`
</script>

<template>
  <StatTileGroup
    v-if="call.name === 'get_metrics' && DRAWN.includes(status)"
    aria-label="shop.example.com, last hour"
  >
    <StatTile
      label="Requests"
      :value="metrics.requests ?? null"
      :trend="metrics.requestsTrend ?? []"
      :loading="loading"
    />
    <StatTile
      label="Cache hit ratio"
      :value="metrics.cacheHitRatio ?? null"
      :trend="metrics.cacheHitRatioTrend ?? []"
      :format-value="percent"
      unit="%"
      :loading="loading"
    />
    <StatTile
      label="Error rate"
      :value="metrics.errorRate ?? null"
      :trend="metrics.errorRateTrend ?? []"
      :format-value="percent"
      unit="%"
      inverse
      :loading="loading"
    />
    <StatTile
      label="Latency p95"
      :value="metrics.latency ?? null"
      :trend="metrics.latencyTrend ?? []"
      unit="ms"
      :loading="loading"
    />
  </StatTileGroup>
</template>
