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
  import { computed, nextTick, ref, watch } from 'vue'

  import { useEnvironmentDraft } from '../composables/use-environment-draft'
  import type { EnvironmentSettings } from '../detail-environment.vue'
  import { BRANCH_MODE, POLICY, ROBOTS, termOptions } from '../lib/environment-vocabulary'
  import EnvironmentSaveBar from './environment-save-bar.vue'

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
  }

  const props = withDefaults(defineProps<EnvironmentSettingsProps>(), {
    deploymentSettingName: '',
    draft: undefined,
    takenNames: () => [],
    saving: false,
    saveError: ''
  })

  const emit = defineEmits<{
    save: [event: Event, values: EnvironmentSettings]
    reveal: []
  }>()

  const dirty = defineModel<boolean>('dirty', { default: false })

  defineSlots<{ default?(): unknown }>()

  const formEl = ref<HTMLFormElement | null>(null)
  let trigger: Event = new Event('submit')
  const draft = useEnvironmentDraft({
    record: () => props.settings,
    draft: () => props.draft,
    saving: () => props.saving,
    saveError: () => props.saveError,
    takenNames: () => props.takenNames.filter((name) => name !== props.settings.name),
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

  const policyNotice = computed(() => {
    const next = `The next deployment uses a Deployment Setting set to ${POLICY[form.deploymentPolicy].label}`
    const current = props.deploymentSettingName
      ? `; ${props.deploymentSettingName} no longer serves it`
      : ''
    return `${next}${current}. The current version keeps serving until then.`
  })
  watch(
    () => form.trackingOn,
    (on) => {
      if (on && !form.trackingBranch.trim()) form.trackingBranch = 'main'
    }
  )

  const policyOptions = termOptions(POLICY)
  const robotsOptions = termOptions(ROBOTS)
  const modeOptions = (Object.keys(BRANCH_MODE) as (keyof typeof BRANCH_MODE)[]).map((value) => ({
    value,
    label: BRANCH_MODE[value]
  }))
  defineExpose({
    /** Asks before leaving with unsaved edits; resolves true when the page may be left. */
    confirmLeave: guard.confirmLeave
  })
</script>

<template>
  <form
    ref="formEl"
    data-block="detail/detail-environment"
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
    novalidate
    @submit.prevent="onSave"
  >
    <Alert
      v-if="saveError"
      severity="danger"
      :label="saveError"
    />
    <SettingsGroup label="General">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Name"
              description="How the environment reads in lists, URLs and the CLI."
              required
            >
              <Input
                v-model="form.name"
                aria-label="Name"
                required
                class="w-full"
                :readonly="saving"
                :invalid="Boolean(errors.name)"
                :aria-describedby="errors.name ? 'environment-name-error' : undefined"
              />
              <FieldError
                v-if="errors.name"
                id="environment-name-error"
                >{{ errors.name }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              title="Description"
              description="What the environment is for, shown on its Overview."
              variant="stacked"
            >
              <Textarea
                v-model="form.description"
                aria-label="Description"
                :min-rows="2"
                :readonly="saving"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Settings">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Deployment policy"
              :description="POLICY[form.deploymentPolicy].meaning"
            >
              <Select
                v-model="form.deploymentPolicy"
                :options="policyOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  aria-label="Deployment policy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
            <div
              v-if="policyChanged"
              class="px-(--spacing-md) pb-(--spacing-md)"
            >
              <Alert
                severity="warning"
                :label="policyNotice"
              />
            </div>
            <SettingsRow
              title="Robots policy"
              :description="ROBOTS[form.robotsPolicy].meaning"
            >
              <Select
                v-model="form.robotsPolicy"
                :options="robotsOptions"
                class="w-full"
                :readonly="saving"
              >
                <Select.Trigger
                  class="w-full"
                  aria-label="Robots policy"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Protection">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="IP allowlist"
              description="Only these addresses reach the environment; everyone else gets 403 Forbidden."
              variant="compact"
            >
              <Switch
                v-model="form.allowlistOn"
                aria-label="IP allowlist"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.allowlistOn"
              key="allowlist"
              title="Allowed addresses"
              description="One IPv4 address or CIDR range per line, such as 203.0.113.0/24."
              variant="stacked"
              :depth="1"
            >
              <Textarea
                v-model="form.allowlist"
                aria-label="Allowed addresses"
                monospace
                :min-rows="4"
                :readonly="saving"
                :invalid="Boolean(errors.ipAllowlist)"
                :aria-describedby="errors.ipAllowlist ? 'environment-allowlist-error' : undefined"
              />
              <FieldError
                v-if="errors.ipAllowlist"
                id="environment-allowlist-error"
                >{{ errors.ipAllowlist }}</FieldError
              >
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup label="Branch tracking">
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              title="Branch tracking"
              description="Track a Git branch pattern to trigger builds."
              variant="compact"
            >
              <Switch
                v-model="form.trackingOn"
                aria-label="Branch tracking"
                :readonly="saving"
              />
            </SettingsRow>
            <SettingsRow
              v-if="form.trackingOn"
              key="tracking"
              title="Branch match"
              description="Which branch names deploy here."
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
                    aria-label="Branch match"
                  />
                  <Select.Content />
                </Select>
                <Input
                  v-model="form.trackingBranch"
                  aria-label="Branch match pattern"
                  placeholder="main"
                  class="min-w-40 flex-1"
                  :readonly="saving"
                  :invalid="Boolean(errors.branch)"
                  :aria-describedby="errors.branch ? 'environment-branch-error' : undefined"
                />
              </div>
              <FieldError
                v-if="errors.branch"
                id="environment-branch-error"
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
      @save="onSave"
      @discard="draft.discard"
    />
  </form>
</template>
