<script setup lang="ts">
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { nextTick, ref } from 'vue'

  import {
    sampleSources,
    sampleSubmissions,
    sampleSummary,
    sampleVerdictSplit
  } from '../blocks/dashboard-scan-results.sample'
  import DashboardScanResults, {
    type ScanResultsVerdict
  } from '../blocks/dashboard-scan-results.vue'
  import { useMockRequest } from '../lib/mock-request'

  const { loading, run: refresh } = useMockRequest(700)
  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })

  const showVerdict = async (value: ScanResultsVerdict) => {
    query.value = {
      tokens: [{ propertyKey: 'verdict', operator: '=', value }],
      operation: 'and'
    }
    await nextTick()
    const submissions = document.getElementById('submissions')
    submissions?.focus({ preventScroll: true })
    submissions?.scrollIntoView({ block: 'start' })
  }
</script>

<template>
  <DashboardScanResults
    v-model:query="query"
    :summary="sampleSummary"
    :verdict-split="sampleVerdictSplit"
    :sources="sampleSources"
    :submissions="sampleSubmissions"
    :loading="loading"
    @refresh="refresh()"
    @retry="refresh()"
    @view-held="showVerdict('pending')"
    @view-alerts="showVerdict('flagged')"
  />
</template>
