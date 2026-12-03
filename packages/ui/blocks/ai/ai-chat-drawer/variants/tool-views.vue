<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import {
    type SampleDiagnosis,
    sampleMetricsOf,
    sampleMetricTools,
    sampleToolViewMessages
  } from '../sample'

  const diagnosisLabels: Record<keyof SampleDiagnosis, string> = {
    cause: 'Cause',
    origin: 'Origin',
    firstSeen: 'First seen',
    fix: 'Fix'
  }

  function diagnosisOf(data: unknown): [string, string][] {
    if (!data || typeof data !== 'object') return []
    const record = data as Record<string, unknown>
    return Object.entries(diagnosisLabels).flatMap(([key, label]) =>
      typeof record[key] === 'string' ? [[label, record[key] as string]] : []
    )
  }
</script>

<template>
  <AiChatDrawer
    :messages="sampleToolViewMessages"
    :tools="sampleMetricTools"
  >
    <template #tool="{ call, result, status }">
      <StatTileGroup
        v-if="
          call.name === 'get_workload_metrics' &&
          status === 'success' &&
          sampleMetricsOf(result?.content)
        "
        aria-label="Storefront, last hour"
      >
        <StatTile
          label="Requests / second"
          :value="sampleMetricsOf(result?.content)?.requests"
          unit="/s"
        />
        <StatTile
          label="Error rate"
          :value="sampleMetricsOf(result?.content)?.errorRate"
          unit="%"
          inverse
        />
        <StatTile
          label="Latency, p95"
          :value="sampleMetricsOf(result?.content)?.latency"
          unit="ms"
        />
      </StatTileGroup>
    </template>
    <template #structured="{ data }">
      <KeyValueList
        v-if="diagnosisOf(data).length"
        aria-label="Diagnosis"
      >
        <KeyValueList.Item
          v-for="[label, value] in diagnosisOf(data)"
          :key="label"
          :label="label"
        >
          {{ value }}
        </KeyValueList.Item>
      </KeyValueList>
    </template>
  </AiChatDrawer>
</template>
