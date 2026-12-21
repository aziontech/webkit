<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import RuleList, { type RuleListRule } from '../blocks/view-rule-list.vue'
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

  const onEdit = (_event: MouseEvent, rule: RuleListRule) =>
    router.push(`/console/secure/rules/${encodeURIComponent(rule.id)}/edit`)
</script>

<template>
  <RuleList
    :rules="secureRules"
    :loading="loading"
    :saving="saving"
    @create="router.push('/console/secure/rules/new')"
    @edit="onEdit"
    @retry="refresh"
    @save="onSave"
  />
</template>
