<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'

  import AiChat from '../ai-chat.vue'

  interface Metrics {
    requests: number
    cacheHitRatio: number
    errorRate: number
    requestsTrend: number[]
  }

  interface Diagnosis {
    workload?: string
    status?: string
    cause?: string
    nextStep?: string
  }

  const messages: AiChatMessage[] = [
    {
      id: 'q1',
      role: 'user',
      parts: [{ type: 'text', content: 'How is acme-store doing this week?' }],
      createdAt: new Date('2026-11-19T11:02:00')
    },
    {
      id: 'a1',
      role: 'assistant',
      parts: [
        {
          type: 'tool-call',
          id: 'metrics-call',
          name: 'get_metrics',
          arguments: '{"workload":"acme-store","range":"7d"}',
          state: 'complete',
          output: {
            requests: 8400000,
            cacheHitRatio: 92,
            errorRate: 0.4,
            requestsTrend: [1.1, 1.2, 1.15, 1.25, 1.2, 1.22, 1.26]
          }
        },
        {
          type: 'tool-call',
          id: 'purge-call',
          name: 'purge_cache',
          arguments: '{"url":"https://shop.example.com/products"}',
          state: 'complete',
          output: { purged: 1 }
        },
        {
          type: 'text',
          content:
            'acme-store served **8.4 million requests** this week. The cache hit ratio rose to 92%, and I purged the cached products page so the new prices show.'
        },
        {
          type: 'structured-output',
          status: 'complete',
          raw: '{"workload":"acme-store","status":"Healthy","cause":"No errors above the usual rate","nextStep":"Keep the current cache settings"}',
          data: {
            workload: 'acme-store',
            status: 'Healthy',
            cause: 'No errors above the usual rate',
            nextStep: 'Keep the current cache settings'
          }
        }
      ],
      createdAt: new Date('2026-11-19T11:02:00')
    }
  ]

  const tools = {
    get_metrics: { title: 'Reading the metrics' },
    purge_cache: { title: 'Purging the cache' }
  }

  const metricsOf = (output: unknown) => output as Metrics
  const diagnosisOf = (data: unknown) => (data ?? {}) as Diagnosis
</script>

<template>
  <AiChat
    :messages="messages"
    :tools="tools"
  >
    <template #tool="{ call, status }">
      <StatTileGroup
        v-if="call.name === 'get_metrics' && status === 'success'"
        aria-label="acme-store this week"
      >
        <StatTile
          label="Requests"
          :value="metricsOf(call.output).requests"
          :trend="metricsOf(call.output).requestsTrend"
        />
        <StatTile
          label="Cache hit ratio"
          :value="metricsOf(call.output).cacheHitRatio"
          unit="%"
        />
        <StatTile
          label="Error rate"
          :value="metricsOf(call.output).errorRate"
          unit="%"
          inverse
        />
      </StatTileGroup>
    </template>
    <template #structured="{ data }">
      <KeyValueList aria-label="Workload diagnosis">
        <KeyValueList.Item label="Workload">{{ diagnosisOf(data).workload }}</KeyValueList.Item>
        <KeyValueList.Item label="Status">
          <StatusIndicator
            v-if="diagnosisOf(data).status"
            severity="success"
            :label="diagnosisOf(data).status"
          />
        </KeyValueList.Item>
        <KeyValueList.Item label="Cause">{{ diagnosisOf(data).cause }}</KeyValueList.Item>
        <KeyValueList.Item label="Next step">{{ diagnosisOf(data).nextStep }}</KeyValueList.Item>
      </KeyValueList>
    </template>
  </AiChat>
</template>
