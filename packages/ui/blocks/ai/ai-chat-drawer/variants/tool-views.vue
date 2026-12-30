<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
  import {
    type AiChatToolCallPart,
    type AiChatToolResultPart,
    toolOutputOf
  } from '@aziontech/ui/utils/ai-chat'
  import { useTemplateRef } from 'vue'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import AiChatStructuredFields from '../parts/ai-chat-structured-fields.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import {
    sampleDiagnosisFields,
    sampleDrawerProps,
    sampleMetricTools,
    sampleToolViewMessages,
    type SampleWorkloadMetrics
  } from '../sample'

  const metricsOf = (call: AiChatToolCallPart, result?: AiChatToolResultPart) =>
    toolOutputOf<SampleWorkloadMetrics>(call, result)

  const chat = useTemplateRef('chat')
</script>

<template>
  <SampleConsole :chat="chat">
    <AiChatDrawer
      ref="chat"
      v-bind="sampleDrawerProps"
      :messages="sampleToolViewMessages"
      :tools="sampleMetricTools"
    >
      <template #tool="{ call, result, status }">
        <StatTileGroup
          v-if="
            call.name === 'get_workload_metrics' && status === 'success' && metricsOf(call, result)
          "
          aria-label="Storefront, last hour"
        >
          <StatTile
            label="Requests / second"
            :value="metricsOf(call, result)?.requests"
            unit="/s"
          />
          <StatTile
            label="Error rate"
            :value="metricsOf(call, result)?.errorRate"
            unit="%"
            inverse
          />
          <StatTile
            label="Latency, p95"
            :value="metricsOf(call, result)?.latency"
            unit="ms"
          />
        </StatTileGroup>
      </template>
      <template #structured="{ part, data }">
        <AiChatStructuredFields
          v-if="data && typeof data === 'object'"
          :data="data"
          :fields="sampleDiagnosisFields"
          :streaming="part.status === 'streaming'"
          aria-label="Diagnosis"
        />
      </template>
    </AiChatDrawer>
  </SampleConsole>
</template>
