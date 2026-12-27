<script setup lang="ts">
  import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'

  import AiChat from '../ai-chat.vue'
  import AiChatMetricsView from '../parts/ai-chat-metrics-view.vue'
  import AiChatStructuredFields from '../parts/ai-chat-structured-fields.vue'
  import { sampleChatProps, sampleDiagnosis, sampleDiagnosisFields, sampleMetrics } from '../sample'

  const messages: AiChatMessage[] = [
    {
      id: 'q1',
      role: 'user',
      parts: [{ type: 'text', content: 'How is shop.example.com doing?' }],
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
          arguments: '{"application":"acme-store","domain":"shop.example.com"}',
          state: 'complete',
          output: sampleMetrics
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
            'shop.example.com served **182.4K requests** in the last hour, 94.2% of them from the cache, and I purged the cached products page so the new prices show.'
        },
        {
          type: 'structured-output',
          status: 'complete',
          raw: JSON.stringify(sampleDiagnosis),
          data: sampleDiagnosis
        }
      ],
      createdAt: new Date('2026-11-19T11:02:00')
    }
  ]

  const tools = {
    get_metrics: { title: 'Reading the metrics' },
    purge_cache: { title: 'Purging the cache' }
  }
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="messages"
    :tools="tools"
  >
    <template #tool="{ call, result, status }">
      <AiChatMetricsView
        v-if="call.name === 'get_metrics'"
        :call="call"
        :result="result"
        :status="status"
        aria-label="shop.example.com, last hour"
      />
    </template>
    <template #structured="{ part, data }">
      <AiChatStructuredFields
        :data="data"
        :fields="sampleDiagnosisFields"
        :streaming="part.status === 'streaming'"
        aria-label="Workload diagnosis"
      />
    </template>
  </AiChat>
</template>
