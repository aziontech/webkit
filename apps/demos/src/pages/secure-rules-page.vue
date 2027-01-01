<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import RuleList, { type RuleListPhase, type RuleListRule } from '../blocks/view-rule-list.vue'
  import { eventsOf, metricsOf } from '../lib/observe'
  import { commitSecureRules, secureRules } from '../lib/secure-rules'

  const router = useRouter()

  const loading = ref(false)
  const saving = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onSave = (_event: MouseEvent, rules: RuleListRule[]) => {
    if (saving.value) return
    saving.value = true
    setTimeout(() => {
      commitSecureRules(rules)
      saving.value = false
    }, 900)
  }

  const onCreate = (_event: MouseEvent, phase?: RuleListPhase) =>
    router.push({ path: '/console/secure/rules/new', query: { phase } })

  const onEdit = (_event: MouseEvent, rule: RuleListRule) =>
    router.push(`/console/secure/rules/${encodeURIComponent(rule.id)}/edit`)
</script>

<template>
  <RuleList
    :rules="secureRules"
    :logs-href="eventsOf('application', 'acme-store')"
    :metrics-href="metricsOf('application', 'acme-store')"
    :loading="loading"
    :saving="saving"
    @create="onCreate"
    @edit="onEdit"
    @retry="refresh"
    @save="onSave"
  />
</template>
