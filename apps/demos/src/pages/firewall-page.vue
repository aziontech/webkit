<script setup lang="ts">
  import type { RuleForm } from '../blocks/view-rule-list.rule-builder'
  import { sampleFirewallRules } from '../blocks/view-rule-list.sample'
  import { useRuleEditing } from '../blocks/view-rule-list.use-rule-editing'
  import ViewRuleList, { type RuleListRule } from '../blocks/view-rule-list.vue'
  import RuleBuilderDrawer from '../blocks/view-rule-list-rule-builder-drawer.vue'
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
  } = useRuleEditing(undefined, sampleFirewallRules)

  const orderRequest = useMockRequest(900)
  const ruleRequest = useMockRequest(900)

  const onSave = (_event: MouseEvent, next: RuleListRule[]) =>
    orderRequest.run(() => commitOrder(next))
  const onApply = (_event: Event, form: RuleForm) => {
    const saved = { ...form }
    ruleRequest.run(() => applyRule(saved))
  }
</script>

<template>
  <ViewRuleList
    subject="firewall"
    :rules="rules"
    :saving="orderRequest.loading.value"
    @edit="(_event, row) => openRule(row)"
    @create="(_event, phase) => addRule(phase)"
    @save="onSave"
  />

  <RuleBuilderDrawer
    v-model:open="builderOpen"
    :seed="editingRule"
    :new-phase="newRulePhase"
    :saving="ruleRequest.loading.value"
    @apply="onApply"
  />
</template>
