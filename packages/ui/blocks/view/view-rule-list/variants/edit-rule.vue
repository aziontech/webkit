<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { useRuleEditing } from '../composables/use-rule-editing'
  import type { RuleForm } from '../lib/rule-builder'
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
    applyRule
  } = useRuleEditing()

  const applying = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(timer))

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
    :new-phase="newRulePhase"
    :saving="applying"
    @apply="onApply"
  />
</template>
