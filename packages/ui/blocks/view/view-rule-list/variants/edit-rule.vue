<script setup lang="ts">
  import { useRuleEditing } from '../composables/use-rule-editing'
  import RuleBuilderDrawer from '../parts/rule-builder-drawer.vue'
  import ViewRuleList from '../view-rule-list.vue'

  const {
    rules,
    saving,
    builderOpen,
    editingRule,
    newRulePhase,
    onSave,
    openRule,
    addRule,
    builderSaving,
    submitRule
  } = useRuleEditing()

  openRule(rules.value.find((rule) => rule.name === 'Docs rewrite') ?? null)
</script>

<template>
  <ViewRuleList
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
    :saving="builderSaving"
    @submit="submitRule"
  />
</template>
