<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { samplePolicy, samplePolicyModules, samplePolicyTabs } from './edit-resource.sample'
  import { useSettingsDraft } from './edit-resource.use-settings-draft'
  import PolicyGroups, { type PolicySettingsRecord } from './edit-resource-policy-groups.vue'
  import SettingsTabPage from './edit-resource-settings-tab-page.vue'

  export interface PolicySettingsPageProps {
    /** Unsaved edits the form opens with, so the save bar is up. */
    defaultDraft?: Partial<PolicySettingsRecord>
    /** Opens with the save in flight: the fields turn read-only, Discard locks and Save spins. */
    defaultSaving?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<PolicySettingsPageProps>(), {
    defaultDraft: () => ({}),
    defaultSaving: false,
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const activeTab = ref('main-settings')
  const nameError = ref(false)

  const validate = () => {
    if (form.name.trim()) return true
    nameError.value = true
    nextTick(() => document.getElementById('resource-name')?.focus())
    return false
  }

  const { form, saving, dirty, save, discard, leave } = useSettingsDraft(samplePolicy, {
    draft: props.defaultDraft,
    saving: props.defaultSaving,
    validate
  })

  watch(
    () => form.name,
    () => {
      nameError.value = false
    }
  )
</script>

<template>
  <SettingsTabPage
    data-block="edit/edit-resource"
    v-model:tab="activeTab"
    :tabs="samplePolicyTabs"
    :name="samplePolicy.name"
    :title="copy.settingsTitle"
    :description="copy.policyDescription"
    docs-href="https://example.com/docs/security-policies"
    :dirty="dirty"
    :saving="saving"
    :guard="leave"
    :labels="labels"
    @save="save"
    @discard="discard"
  >
    <fieldset
      v-if="defaultSaving"
      class="m-0 flex min-w-0 flex-col border-0 p-0"
    >
      <legend class="sr-only">{{ copy.settingsTitle }}</legend>
      <PolicyGroups
        v-model:name="form.name"
        v-model:active="form.active"
        v-model:debug-rules="form.debugRules"
        v-model:selected-keys="form.modules"
        :modules="samplePolicyModules"
        :name-invalid="nameError"
        :readonly="saving"
        :labels="labels"
      />
    </fieldset>
    <PolicyGroups
      v-else
      v-model:name="form.name"
      v-model:active="form.active"
      v-model:debug-rules="form.debugRules"
      v-model:selected-keys="form.modules"
      :modules="samplePolicyModules"
      :name-invalid="nameError"
      :labels="labels"
    />
    <template #message> {{ copy.unsavedChanges }} </template>
  </SettingsTabPage>
</template>
