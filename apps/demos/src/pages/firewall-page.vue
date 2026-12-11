<script setup lang="ts">
  import { sampleFirewallRules } from '../blocks/view-rule-list.sample'
  import { useRuleEditing } from '../blocks/view-rule-list.use-rule-editing'
  import ViewRuleList from '../blocks/view-rule-list.vue'
  import RuleBuilderDrawer from '../blocks/view-rule-list-rule-builder-drawer.vue'

  const {
    rules,
    saving,
    builderOpen,
    editingRule,
    newRulePhase,
    onSave,
    openRule,
    addRule,
    applyRule
  } = useRuleEditing(undefined, sampleFirewallRules)
</script>

<template>
  <ViewRuleList
    subject="firewall"
    :rules="rules"
    :saving="saving"
    @edit="(_event, row) => openRule(row)"
    @create="(_event, phase) => addRule(phase)"
    @save="onSave"
  />

  <RuleBuilderDrawer
    v-model:open="builderOpen"
    :seed="editingRule"
    :new-phase="newRulePhase"
    @apply="(_event, form) => applyRule(form)"
  />
</template>
