<script setup lang="ts">
  import { ref } from 'vue'

  import ViewWafTuning, {
    type WafTuningAllowPayload,
    type WafTuningRange
  } from '../blocks/view-waf-tuning.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'
  import { allowWafMatches, useWafMatches } from '../lib/waf-matches'

  const range = ref<WafTuningRange>('24h')
  const matches = useWafMatches(range)
  const { loading, run: refresh } = useMockRequest(600)
  const { loading: allowing, run: runAllow } = useMockRequest(700)

  const onAllow = (_event: Event, payload: WafTuningAllowPayload) => {
    if (payload.matches.length) runAllow(() => allowWafMatches(payload.matches))
  }
</script>

<template>
  <ViewWafTuning
    v-model:range="range"
    :matches="matches"
    :events-href="eventsOf('waf', 'production-waf')"
    :loading="loading"
    :allowing="allowing"
    @refresh="refresh()"
    @retry="refresh()"
    @allow="onAllow"
  />
</template>
