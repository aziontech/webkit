<script setup lang="ts">
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { nextTick, reactive, ref, watch } from 'vue'

  import { RESOURCE_COPY, resourceMenu } from '../lib/resource-copy'
  import { policyModules, policyTabs } from '../lib/resource-options'
  import PolicyGroups from '../parts/policy-groups.vue'
  import SettingsTabPage from '../parts/settings-tab-page.vue'
  import { sampleEventsHref, samplePolicy, samplePolicyProjectName } from '../sample'

  const groupsEl = ref<InstanceType<typeof PolicyGroups> | null>(null)
  const menu = resourceMenu(RESOURCE_COPY, {
    eventsHref: sampleEventsHref('firewall', samplePolicy.name)
  })
  const activeTab = ref('main-settings')

  const form = reactive({ ...structuredClone(samplePolicy), debugRules: true })
  const saving = ref(false)

  const commitSave = () =>
    new Promise<void>((resolve) => {
      saving.value = true
      setTimeout(() => {
        guard.commit()
        saving.value = false
        resolve()
      }, 900)
    })

  const guard = useLeaveGuard(() => form, {
    scope: 'tab',
    onDiscard: (baseline) => Object.assign(form, baseline),
    onSave: commitSave
  })
  guard.commit(samplePolicy)

  const nameError = ref(false)
  watch(
    () => form.name,
    () => {
      nameError.value = false
    }
  )

  const save = () => {
    if (!form.name.trim()) {
      nameError.value = true
      nextTick(() => groupsEl.value?.focusName())
      return
    }
    commitSave()
  }
</script>

<template>
  <SettingsTabPage
    v-model:tab="activeTab"
    :tabs="policyTabs(RESOURCE_COPY)"
    :name="samplePolicy.name"
    :menu="menu"
    :menu-label="RESOURCE_COPY.policyActions"
    title="Settings"
    description="Core configuration for this policy."
    docs-href="https://example.com/docs/security-policies"
    :dirty="guard.isDirty.value"
    :saving="saving"
    :guard="guard"
    dirty-tab="main-settings"
    @save="save"
    @discard="guard.discard"
  >
    <PolicyGroups
      ref="groupsEl"
      v-model:name="form.name"
      v-model:active="form.active"
      v-model:debug-rules="form.debugRules"
      v-model:selected-keys="form.modules"
      :modules="policyModules(RESOURCE_COPY)"
      :project-name="samplePolicyProjectName"
      :name-invalid="nameError"
    />
    <template #message> You have unsaved changes. </template>
  </SettingsTabPage>
</template>
