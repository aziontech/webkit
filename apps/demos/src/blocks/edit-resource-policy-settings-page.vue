<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy, resourceMenu } from './edit-resource.resource-copy'
  import { policyModules, policyTabs } from './edit-resource.resource-options'
  import { useSettingsDraft } from './edit-resource.use-settings-draft'
  import PolicyGroups, { type PolicySettingsRecord } from './edit-resource-policy-groups.vue'
  import SettingsNoRecord from './edit-resource-settings-no-record.vue'
  import SettingsTabPage from './edit-resource-settings-tab-page.vue'

  export interface PolicySettingsPageProps {
    /** The saved policy the form opens on. Left out, an empty state takes the form's place. */
    record?: PolicySettingsRecord
    /** The project the policy protects, shown read-only under General; left out, the row is not shown. */
    projectName?: string
    /** Unsaved edits the form opens with, so the save bar is up. */
    defaultDraft?: Partial<PolicySettingsRecord>
    /** The save is in flight: the fields turn read-only, Discard locks and Save spins. */
    loading?: boolean
    /** Why the save failed; the edits are kept for a retry. */
    error?: string
    /** Address of the Events page filtered to this policy; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<PolicySettingsPageProps>(), {
    record: undefined,
    projectName: '',
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** A valid policy to save. */
    submit: [event: Event, values: PolicySettingsRecord]
  }>()

  const NO_POLICY: PolicySettingsRecord = {
    name: '',
    active: false,
    debugRules: false,
    modules: []
  }
  const record = computed<PolicySettingsRecord>(() => props.record ?? NO_POLICY)

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const activeTab = ref('main-settings')
  const groupsEl = ref<InstanceType<typeof PolicyGroups> | null>(null)
  const nameError = ref(false)

  const validate = () => {
    if (form.name.trim()) return true
    nameError.value = true
    nextTick(() => groupsEl.value?.focusName())
    return false
  }

  const { form, saving, dirty, save, discard, leave } = useSettingsDraft(record, {
    draft: props.defaultDraft,
    loading: () => props.loading,
    error: () => props.error,
    submit: (event, values) => emit('submit', event, values),
    validate,
    failure: () => ({ title: copy.value.settingsSaveFailed, retry: copy.value.retry }),
    onReset: () => {
      nameError.value = false
    }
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
    :tabs="policyTabs(copy)"
    :name="record.name || copy.settingsTitle"
    :empty="!props.record"
    :menu="resourceMenu(copy, { eventsHref })"
    :menu-label="copy.policyActions"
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
    <SettingsNoRecord
      v-if="!props.record"
      :heading-level="2"
      :labels="labels"
    />
    <fieldset
      v-else
      class="m-0 flex min-w-0 flex-col border-0 p-0"
    >
      <legend class="sr-only">{{ copy.settingsTitle }}</legend>
      <PolicyGroups
        ref="groupsEl"
        v-model:name="form.name"
        v-model:active="form.active"
        v-model:debug-rules="form.debugRules"
        v-model:selected-keys="form.modules"
        :modules="policyModules(copy)"
        :project-name="projectName"
        :name-invalid="nameError"
        :readonly="saving"
        :labels="labels"
      />
    </fieldset>
    <template #message> {{ copy.unsavedChanges }} </template>
  </SettingsTabPage>
</template>
