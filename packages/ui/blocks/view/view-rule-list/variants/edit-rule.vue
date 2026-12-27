<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { useRuleEditing } from '../composables/use-rule-editing'
  import type { RuleForm } from '../lib/rule-builder'
  import RuleBuilderDrawer from '../parts/rule-builder-drawer.vue'
  import { sampleApplicationRules, sampleRuleCatalog, sampleRuleDetails } from '../sample'
  import ViewRuleList, { type RuleListRule } from '../view-rule-list.vue'

  const {
    rules,
    builderOpen,
    editingRule,
    newRulePhase,
    commitOrder,
    openRule,
    addRule,
    applyRule
  } = useRuleEditing(undefined, sampleApplicationRules, sampleRuleDetails)

  const saving = ref(false)
  const applying = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => {
    clearTimeout(timer)
    clearTimeout(saveTimer)
  })

  const onSave = (_event: MouseEvent, next: RuleListRule[]) => {
    if (saving.value) return
    saving.value = true
    saveTimer = setTimeout(() => {
      commitOrder(next)
      saving.value = false
    }, 900)
  }

  const onApply = (_event: Event, form: RuleForm) => {
    const saved = { ...form }
    applying.value = true
    timer = setTimeout(() => {
      applying.value = false
      applyRule(saved)
    }, 900)
  }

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
    :catalog="sampleRuleCatalog"
    :new-phase="newRulePhase"
    :saving="applying"
    @apply="onApply"
  />
</template>
