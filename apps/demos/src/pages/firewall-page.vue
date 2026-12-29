<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import DeleteDialog from '../blocks/edit-delete-dialog.vue'
  import { FIREWALL_RULE_SOURCES } from '../blocks/edit-rule-builder.firewall-rules-copy'
  import { sampleFirewallSources } from '../blocks/edit-rule-builder.sample'
  import RuleBuilder, { type RuleBuilderRule } from '../blocks/edit-rule-builder.vue'
  import ViewRuleList, { type RuleListRule } from '../blocks/view-rule-list.vue'
  import { useDemoState } from '../lib/demo-state'
  import {
    commitFirewallRules,
    deleteFirewallRule,
    firewallRuleForm,
    firewallRules,
    saveFirewallRule
  } from '../lib/firewall-rules'
  import { useMockRequest } from '../lib/mock-request'
  import { eventsOf } from '../lib/observe'

  const sources = { ...FIREWALL_RULE_SOURCES, ...sampleFirewallSources }

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const listed = computed(() => (state.value === 'empty' ? [] : firewallRules.value))

  const orderRequest = useMockRequest(900)
  const ruleRequest = useMockRequest(900)
  const deleteRequest = useMockRequest(600)

  const builderOpen = ref(false)
  const deleteOpen = ref(false)
  const editing = ref<RuleListRule | null>(null)
  const rule = computed(() => (editing.value ? firewallRuleForm(editing.value) : null))

  const openRule = (row: RuleListRule | null) => {
    editing.value = row
    builderOpen.value = true
  }

  const onSaveOrder = (_event: MouseEvent, next: RuleListRule[]) =>
    orderRequest.run(() => commitFirewallRules(next))

  const onSubmit = (_event: Event, values: RuleBuilderRule) =>
    ruleRequest.run(() => {
      const updated = editing.value
      saveFirewallRule(updated?.id, values)
      if (state.value) clear()
      toast.success(`${values.name} ${updated ? 'updated' : 'created'}.`, { closable: true })
    })

  const onDelete = () =>
    deleteRequest.run(() => {
      if (editing.value) deleteFirewallRule(editing.value.id)
      builderOpen.value = false
    })
</script>

<template>
  <ViewRuleList
    subject="firewall"
    :rules="listed"
    :events-href="eventsOf('firewall', 'production-policy')"
    :loading="loading"
    :error="error"
    :saving="orderRequest.loading.value"
    @edit="(_event, row) => openRule(row)"
    @create="openRule(null)"
    @save="onSaveOrder"
    @retry="refresh(clear)"
  />

  <RuleBuilder
    v-model:open="builderOpen"
    :rule="rule"
    :phases="[]"
    :sources="sources"
    :loading="ruleRequest.loading.value"
    :trigger="false"
    @submit="onSubmit"
    @delete="deleteOpen = true"
  />
  <div hidden>
    <DeleteDialog
      v-model:open="deleteOpen"
      :name="editing?.name"
      noun="rule"
      :loading="deleteRequest.loading.value"
      @delete="onDelete"
    />
  </div>
</template>
