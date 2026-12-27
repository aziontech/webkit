<script setup lang="ts">
  import { computed, onScopeDispose } from 'vue'

  import type { RuleForm } from '../blocks/view-rule-list.rule-builder'
  import { sampleRuleCatalog } from '../blocks/view-rule-list.sample'
  import ViewRuleList, { type RuleListRule } from '../blocks/view-rule-list.vue'
  import RuleBuilderDrawer from '../blocks/view-rule-list-rule-builder-drawer.vue'
  import { useDemoState } from '../lib/demo-state'
  import { firewallRules } from '../lib/firewall-rules'
  import { useMockRequest } from '../lib/mock-request'

  const {
    rules,
    builderOpen,
    editingRule,
    newRulePhase,
    commitOrder,
    openRule,
    addRule,
    applyRule
  } = firewallRules

  const closeBuilder = () => {
    builderOpen.value = false
  }
  closeBuilder()
  onScopeDispose(closeBuilder)

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const listed = computed(() => (state.value === 'empty' ? [] : rules.value))

  const orderRequest = useMockRequest(900)
  const ruleRequest = useMockRequest(900)

  const onSave = (_event: MouseEvent, next: RuleListRule[]) =>
    orderRequest.run(() => commitOrder(next))
  const onApply = (_event: Event, form: RuleForm) => {
    const saved = { ...form }
    ruleRequest.run(() => {
      applyRule(saved)
      if (state.value) clear()
    })
  }
</script>

<template>
  <ViewRuleList
    subject="firewall"
    :rules="listed"
    :loading="loading"
    :error="error"
    :saving="orderRequest.loading.value"
    @edit="(_event, row) => openRule(row)"
    @create="(_event, phase) => addRule(phase)"
    @save="onSave"
    @retry="refresh(clear)"
  />

  <RuleBuilderDrawer
    v-model:open="builderOpen"
    :seed="editingRule"
    :catalog="sampleRuleCatalog"
    :new-phase="newRulePhase"
    :saving="ruleRequest.loading.value"
    @apply="onApply"
  />
</template>
