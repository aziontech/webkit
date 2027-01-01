<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleApplicationRules } from '../sample'
  import ViewRuleList, { type RuleListRule } from '../view-rule-list.vue'

  const rules = ref<RuleListRule[]>(sampleApplicationRules)
  const saving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSave = (_event: MouseEvent, next: RuleListRule[]) => {
    saving.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      rules.value = next
      saving.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ViewRuleList
    :rules="rules"
    logs-href="/real-time-events?application=acme-store&period=15m"
    metrics-href="/real-time-metrics?product=applications&application=acme-store"
    :saving="saving"
    @save="onSave"
  />
</template>
