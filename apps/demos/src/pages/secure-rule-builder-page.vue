<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DeleteDialog from '../blocks/edit-delete-dialog.vue'
  import { sampleRuleSources } from '../blocks/edit-rule-builder.sample'
  import RuleBuilder, { type RuleBuilderRule } from '../blocks/edit-rule-builder.vue'
  import {
    deleteSecureRule,
    findSecureRule,
    saveSecureRule,
    secureRuleForm
  } from '../lib/secure-rules'

  const RULES_PATH = '/console/secure/rules'
  const BUILDER_ROUTES = ['secure-rule-create', 'secure-rule-edit']

  const route = useRoute()
  const router = useRouter()

  const listRule = findSecureRule(route.params.id)
  const rule = secureRuleForm(route.params.id)
  const missing = route.name === 'secure-rule-edit' && !rule

  const startPhase = route.query.phase === 'response' ? 'response' : 'request'

  const open = ref(false)
  const saving = ref(false)
  const deleteOpen = ref(false)
  const deleting = ref(false)

  watch(open, async (isOpen) => {
    if (isOpen || !BUILDER_ROUTES.includes(String(route.name))) return
    await router.push(RULES_PATH)
  })

  onMounted(() => {
    if (missing) router.replace(RULES_PATH)
    else open.value = true
  })

  const onSubmit = (_event: Event, values: RuleBuilderRule) => {
    if (saving.value) return
    saving.value = true
    setTimeout(() => {
      saveSecureRule(listRule?.id, values)
      saving.value = false
      toast.success(`${values.name} ${rule ? 'updated' : 'created'}.`, { closable: true })
    }, 700)
  }

  const onDelete = () => {
    if (!listRule || deleting.value) return
    deleting.value = true
    setTimeout(() => {
      deleteSecureRule(listRule.id)
      deleting.value = false
      open.value = false
    }, 600)
  }
</script>

<template>
  <div hidden>
    <RuleBuilder
      v-model:open="open"
      :rule="rule"
      :sources="sampleRuleSources"
      :default-phase="startPhase"
      :loading="saving"
      :readonly="listRule?.locked"
      :trigger="false"
      @submit="onSubmit"
      @delete="deleteOpen = true"
    />
    <DeleteDialog
      v-model:open="deleteOpen"
      :name="listRule?.name"
      noun="rule"
      :loading="deleting"
      @delete="onDelete"
    />
  </div>
</template>
