<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleRule } from '../blocks/edit-rule-builder.sample'
  import RuleBuilder, { type RuleBuilderRule } from '../blocks/edit-rule-builder.vue'
  import { sampleApplicationRules } from '../blocks/view-rule-list.sample'

  const RULES_PATH = '/console/secure/rules'
  const BUILDER_ROUTES = ['secure-rule-create', 'secure-rule-edit']

  const route = useRoute()
  const router = useRouter()

  const listRule = sampleApplicationRules.find((item) => item.id === route.params.id)
  const rule: RuleBuilderRule | null = listRule
    ? {
        ...sampleRule,
        name: listRule.name,
        description: listRule.description,
        phase: listRule.phase,
        active: listRule.active
      }
    : null
  const missing = route.name === 'secure-rule-edit' && !rule

  const open = ref(false)
  const saving = ref(false)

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
      saving.value = false
      toast.success(`${values.name} ${rule ? 'updated' : 'created'}.`, { closable: true })
    }, 700)
  }

  const onDelete = (_event: Event, deleted: RuleBuilderRule) => {
    toast.success(`${deleted.name} deleted.`, { closable: true })
    open.value = false
  }
</script>

<template>
  <div hidden>
    <RuleBuilder
      v-model:open="open"
      :rule="rule"
      :loading="saving"
      :trigger="false"
      @submit="onSubmit"
      @delete="onDelete"
    />
  </div>
</template>
