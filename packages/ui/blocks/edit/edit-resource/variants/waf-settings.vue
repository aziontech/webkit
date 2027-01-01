<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import WafSettingsPage from '../parts/waf-settings-page.vue'
  import { sampleLogsHref, sampleWafRuleSet } from '../sample'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <WafSettingsPage
    :record="sampleWafRuleSet"
    :logs-href="sampleLogsHref('waf', sampleWafRuleSet.name)"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
