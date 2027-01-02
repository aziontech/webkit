<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import { termOptions } from './detail-environment.environment-vocabulary'
  import { useEnvironmentDraft } from './detail-environment.use-environment-draft'
  import type { EnvironmentSettings } from './detail-environment.vue'
  import EnvironmentSaveBar from './detail-environment-environment-save-bar.vue'

  export interface EnvironmentSettingsProps {
    /** The saved settings the form starts from. */
    settings: EnvironmentSettings
    /** The current Deployment Setting, named in the policy warning; empty when none. */
    deploymentSettingName?: string
    /** Unsaved edits the form opens with, so it starts dirty. */
    draft?: Partial<EnvironmentSettings>
    /** Names of the service's other environments; a new name must differ. */
    takenNames?: string[]
    /** The save request is in flight: the form locks and Save spins. */
    saving?: boolean
    /** Why the save failed; the edits stay. */
    saveError?: string
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentSettingsProps>(), {
    deploymentSettingName: '',
    draft: undefined,
    takenNames: () => [],
    saving: false,
    saveError: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, values: EnvironmentSettings]
    reveal: []
  }>()

  const dirty = defineModel<boolean>('dirty', { default: false })

  defineSlots<{ default?(): unknown }>()

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const nameErrorId = useId()
  const allowlistErrorId = useId()
  const branchErrorId = useId()
  const formEl = ref<HTMLFormElement | null>(null)
  let trigger: Event = new Event('submit')
  const draft = useEnvironmentDraft({
    record: () => props.settings,
    draft: () => props.draft,
    saving: () => props.saving,
    saveError: () => props.saveError,
    takenNames: () => props.takenNames.filter((name) => name !== props.settings.name),
    copy,
    formEl,
    onSave: (values) => emit('save', trigger, values)
  })
  const { form, errors, policyChanged, guard } = draft
  watch(draft.dirty, (next) => (dirty.value = next), { immediate: true })

  const onSave = async (event: Event) => {
    trigger = event
    if (formEl.value && !formEl.value.checkVisibility()) {
      emit('reveal')
      await nextTick()
    }
    await draft.save()
  }

  const policyNotice = computed(() =>
    copy.value.policyNotice(
      copy.value.policy[form.deploymentPolicy].label,
      props.deploymentSettingName
    )
  )
  watch(
    () => form.trackingOn,
    (on) => {
      if (on && !form.trackingBranch.trim()) form.trackingBranch = 'main'
    }
  )

  const policyOptions = computed(() => termOptions(copy.value.policy))
  const robotsOptions = computed(() => termOptions(copy.value.robots))
  const modeOptions = computed(() => {
    const modes = copy.value.branchMode
    return (Object.keys(modes) as (keyof typeof modes)[]).map((value) => ({
      value,
      label: modes[value]
    }))
  })
  defineExpose({
    /** Asks before leaving with unsaved edits; resolves true when the page may be left. */
    confirmLeave: guard.confirmLeave
  })
</script>

<template>
  <form
    ref="formEl"
    data-block="detail/detail-environment"
    class="flex min-w-0 flex-col"
    novalidate
    @submit.prevent="onSave"
  >
    <Alert
      v-if="saveError"
      class="mb-(--layout-section-gap)"
      severity="danger"
      :label="saveError"
    />
    <SettingsGroup :label="copy.general">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.name"
              :description="copy.nameDescription"
              required
            >
              <Input
                v-model="form.name"
                :aria-label="copy.name"
                required
                class="w-full"
                :readonly="saving"
                :invalid="Boolean(errors.name)"
                :aria-describedby="errors.name ? nameErrorId : undefined"
              />
              <FieldError
                v-if="errors.name"
                :id="nameErrorId"
                >{{ errors.name }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              :title="copy.description"
              :description="copy.descriptionDescription"
              variant="stacked"
            >
              <Textarea
                v-model="form.description"
                :aria-label="copy.description"
                :min-rows="2"
                :readonly="saving"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup :label="copy.settingsGroup">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.deploymentPolicy"
              :description="copy.policy[form.deploymentPolicy].meaning"
            >
              <Select
                v-model="form.deploymentPolicy"
                :options="policyOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  :aria-label="copy.deploymentPolicy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
            <li
              v-if="policyChanged"
              class="border-b border-(--border-muted) p-(--spacing-md)"
            >
              <Alert
                severity="warning"
                :label="policyNotice"
              />
            </li>
            <SettingsRow
              :title="copy.robotsPolicy"
              :description="copy.robots[form.robotsPolicy].meaning"
            >
              <Select
                v-model="form.robotsPolicy"
                :options="robotsOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  :aria-label="copy.robotsPolicy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup :label="copy.protection">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.ipAllowlist"
              :description="copy.ipAllowlistDescription"
              variant="compact"
            >
              <Switch
                v-model="form.allowlistOn"
                :aria-label="copy.ipAllowlist"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.allowlistOn"
              key="allowlist"
              :title="copy.allowedAddresses"
              :description="copy.allowedAddressesDescription"
              variant="stacked"
              :depth="1"
            >
              <Textarea
                v-model="form.allowlist"
                :aria-label="copy.allowedAddresses"
                monospace
                :min-rows="4"
                :readonly="saving"
                :invalid="Boolean(errors.ipAllowlist)"
                :aria-describedby="errors.ipAllowlist ? allowlistErrorId : undefined"
              />
              <FieldError
                v-if="errors.ipAllowlist"
                :id="allowlistErrorId"
                >{{ errors.ipAllowlist }}</FieldError
              >
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup :label="copy.branchTracking">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.branchTracking"
              :description="copy.branchTrackingDescription"
              variant="compact"
            >
              <Switch
                v-model="form.trackingOn"
                :aria-label="copy.branchTracking"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.trackingOn"
              key="tracking"
              :title="copy.branchMatch"
              :description="copy.branchMatchDescription"
              :depth="1"
            >
              <div class="flex w-full flex-wrap gap-(--spacing-sm)">
                <Select
                  v-model="form.trackingMode"
                  :options="modeOptions"
                  class="min-w-40 flex-1"
                  :readonly="saving"
                >
                  <Select.Trigger
                    class="w-full"
                    :aria-label="copy.branchMatch"
                  />
                  <Select.Content />
                </Select>
                <Input
                  v-model="form.trackingBranch"
                  :aria-label="copy.branchMatchPattern"
                  :placeholder="copy.branchPlaceholder"
                  class="min-w-40 flex-1"
                  :readonly="saving"
                  :invalid="Boolean(errors.branch)"
                  :aria-describedby="errors.branch ? branchErrorId : undefined"
                />
              </div>
              <FieldError
                v-if="errors.branch"
                :id="branchErrorId"
                >{{ errors.branch }}</FieldError
              >
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <slot />

    <EnvironmentSaveBar
      :visible="draft.dirty.value || saving"
      :saving="saving"
      :guard="guard"
      :labels="labels"
      @save="onSave"
      @discard="draft.discard"
    />
  </form>
</template>
