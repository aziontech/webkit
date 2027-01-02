<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed, nextTick, reactive, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import CreateDrawer, {
    type CreateDrawerCertificate,
    type CreateDrawerDeploymentPolicy,
    type CreateDrawerEnvironment,
    type CreateDrawerSubmission
  } from '../create-drawer.vue'
  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import {
    type BranchMode,
    branchModes,
    deploymentPolicies,
    isIpOrCidr,
    robotsPolicies,
    type RobotsPolicy
  } from '../lib/environment-options'
  import FormDrawer from './form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  /** The values Create environment sends. */
  export interface CreateEnvironmentValues {
    name: string
    description: string
    deploymentPolicy: CreateDrawerDeploymentPolicy
    robotsPolicy: RobotsPolicy
    allowlist: boolean
    cidrs: string
    branchTracking: boolean
    branchMode: BranchMode
    branchMatch: string
  }

  const props = withDefaults(
    defineProps<{
      /** Every environment of the account; a new one cannot repeat a name. */
      environments?: CreateDrawerEnvironment[]
      /** Environments the resource already publishes to. */
      connectedEnvironments?: string[]
      /** Certificates that can serve an own domain. */
      certificates?: CreateDrawerCertificate[]
      /** The Add domain save is in flight. The app closes the drawer through `v-model:open` once it succeeds. */
      loading?: boolean
      /** The Create environment save is in flight. The app adds the environment to `environments` and closes it through `v-model:environment-open`. */
      environmentLoading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    {
      environments: () => [],
      connectedEnvironments: () => [],
      certificates: () => [],
      loading: false,
      environmentLoading: false,
      labels: () => ({})
    }
  )

  const emit = defineEmits<{
    /** A valid Add domain: run the request, then close the drawer and confirm it. */
    submit: [event: Event, values: CreateDrawerSubmission]
    /** A valid Create environment: run the request, then add it to `environments`. */
    'create-environment': [event: Event, values: CreateEnvironmentValues]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const DEPLOYMENT_POLICIES = computed(() => deploymentPolicies(copy.value))
  const ROBOTS_POLICIES = computed(() => robotsPolicies(copy.value))
  const BRANCH_MODES = computed(() => branchModes(copy.value))
  const cidrPlaceholder = '203.0.113.0/24'
  const branchPlaceholder = 'main'
  const submitting = computed(() => props.loading)

  const onSubmit = (event: Event, values: CreateDrawerSubmission) => emit('submit', event, values)

  const environmentOpen = defineModel<boolean>('environmentOpen', { default: false })
  const environmentSubmitting = computed(() => props.environmentLoading)
  const blankEnvironment = (): CreateEnvironmentValues => ({
    name: '',
    description: '',
    deploymentPolicy: 'single_version' as CreateDrawerDeploymentPolicy,
    robotsPolicy: 'preserve_origin' as RobotsPolicy,
    allowlist: false,
    cidrs: '',
    branchTracking: false,
    branchMode: 'branch_is' as BranchMode,
    branchMatch: 'main'
  })
  const environment = reactive(blankEnvironment())
  const environmentErrors = reactive({ name: '', cidrs: '', branchMatch: '' })

  watch(environmentOpen, (isOpen) => {
    if (!isOpen) return
    Object.assign(environment, blankEnvironment())
    Object.assign(environmentErrors, { name: '', cidrs: '', branchMatch: '' })
    nextTick(() => environmentGuard.commit())
  })

  const labelIn =
    <T extends { value: string; label: string }>(list: () => T[]) =>
    (value: string) =>
      list().find((option) => option.value === value)?.label ?? ''
  const deploymentPolicyLabel = labelIn(() => DEPLOYMENT_POLICIES.value)
  const robotsPolicyLabel = labelIn(() => ROBOTS_POLICIES.value)
  const branchModeLabel = labelIn(() => BRANCH_MODES.value)
  const policyHint = computed(() =>
    copy.value.deploymentPolicyHint(
      DEPLOYMENT_POLICIES.value.find((option) => option.value === environment.deploymentPolicy)
        ?.description ?? '',
      deploymentPolicyLabel(environment.deploymentPolicy)
    )
  )
  const robotsHint = computed(
    () =>
      ROBOTS_POLICIES.value.find((option) => option.value === environment.robotsPolicy)
        ?.description ?? ''
  )

  const allowlistEntries = () =>
    environment.cidrs
      .split(/[\s,]+/)
      .map((entry) => entry.trim())
      .filter(Boolean)

  const validateEnvironment = () => {
    const name = environment.name.trim()
    environmentErrors.name = !name
      ? copy.value.required
      : props.environments.some((option) => option.label.toLowerCase() === name.toLowerCase())
        ? copy.value.environmentExists
        : ''
    environmentErrors.cidrs = ''
    if (environment.allowlist) {
      const entries = allowlistEntries()
      const invalid = entries.filter((entry) => !isIpOrCidr(entry))
      if (!entries.length) environmentErrors.cidrs = copy.value.cidrsMissing
      else if (invalid.length) environmentErrors.cidrs = copy.value.cidrsInvalid(invalid.join(', '))
    }
    environmentErrors.branchMatch =
      environment.branchTracking && !environment.branchMatch.trim() ? copy.value.required : ''
    return !environmentErrors.name && !environmentErrors.cidrs && !environmentErrors.branchMatch
  }

  const submitEnvironment = (event: Event) => {
    if (environmentSubmitting.value || !validateEnvironment()) return
    emit('create-environment', event, { ...environment, name: environment.name.trim() })
  }

  const { guard: environmentGuard, onOpenChange: onEnvironmentOpenChange } = useDrawerGuard({
    open: environmentOpen,
    busy: () => environmentSubmitting.value,
    source: () => environment,
    onDiscard: (baseline) => Object.assign(environment, baseline)
  })
</script>

<template>
  <CreateDrawer
    data-block="create/create-drawer"
    v-model:open="open"
    v-model:environment-open="environmentOpen"
    :environments="environments"
    :connected-environments="connectedEnvironments"
    :certificates="certificates"
    :loading="submitting"
    :labels="labels"
    @submit="onSubmit"
  >
    <template #trigger="{ open: openDrawer }">
      <div class="flex flex-wrap items-center gap-(--spacing-sm)">
        <Button
          type="button"
          :label="copy.createEnvironment"
          variant="outline"
          size="medium"
          icon="az az-plus"
          @click="environmentOpen = true"
        />
        <Button
          type="button"
          :label="copy.addDomain"
          variant="outline"
          size="medium"
          icon="az az-plus"
          @click="openDrawer"
        />
      </div>
    </template>
  </CreateDrawer>

  <FormDrawer
    data-block="create/create-drawer"
    :open="environmentOpen"
    :title="copy.createEnvironment"
    :description="copy.createEnvironmentDescription"
    :shortcut-label="copy.createEnvironment"
    :labels="labels"
    :busy="environmentSubmitting"
    :size="open ? 'medium' : 'large'"
    @update:open="onEnvironmentOpenChange"
    @submit="submitEnvironment"
  >
    <SettingsGroup
      :label="copy.general"
      :hint="copy.environmentGeneralHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field
          required
          :invalid="!!environmentErrors.name"
        >
          <Field.Label>{{ copy.nameTitle }}</Field.Label>
          <Input
            v-model="environment.name"
            size="large"
            :placeholder="copy.environmentNamePlaceholder"
            autocomplete="off"
            :disabled="environmentSubmitting"
            @update:model-value="environmentErrors.name = ''"
          />
          <Field.Description>{{
            environmentErrors.name || copy.environmentNameHint
          }}</Field.Description>
        </Field>
        <Field>
          <Field.Label>{{ copy.description }}</Field.Label>
          <Textarea
            v-model="environment.description"
            :rows="2"
            :disabled="environmentSubmitting"
          />
          <Field.Description>{{ copy.environmentDescriptionHint }}</Field.Description>
        </Field>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.settings"
      :hint="copy.environmentSettingsHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field>
          <Field.Label for="environment-deployment-policy">{{ copy.deploymentPolicy }}</Field.Label>
          <Select
            :options="DEPLOYMENT_POLICIES"
            v-model="environment.deploymentPolicy"
            size="large"
            class="w-full"
            :disabled="environmentSubmitting"
            :display-value="deploymentPolicyLabel"
          >
            <Select.Trigger
              id="environment-deployment-policy"
              aria-describedby="environment-deployment-policy-helper"
            />
            <Select.Content />
          </Select>
          <FieldDescription id="environment-deployment-policy-helper">{{
            policyHint
          }}</FieldDescription>
        </Field>
        <Field>
          <Field.Label for="environment-robots-policy">{{ copy.robotsPolicy }}</Field.Label>
          <Select
            :options="ROBOTS_POLICIES"
            v-model="environment.robotsPolicy"
            size="large"
            class="w-full"
            :disabled="environmentSubmitting"
            :display-value="robotsPolicyLabel"
          >
            <Select.Trigger
              id="environment-robots-policy"
              aria-describedby="environment-robots-policy-helper"
            />
            <Select.Content />
          </Select>
          <FieldDescription id="environment-robots-policy-helper">{{
            robotsHint
          }}</FieldDescription>
        </Field>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.protection"
      :hint="copy.protectionHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field.Label>
          <Field
            orientation="horizontal"
            :disabled="environmentSubmitting"
          >
            <Switch
              v-model="environment.allowlist"
              @update:model-value="environmentErrors.cidrs = ''"
            />
            <Field.Content>
              <Field.Title>{{ copy.ipAllowlist }}</Field.Title>
              <Field.Description>{{ copy.ipAllowlistDescription }}</Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>
        <Field
          v-if="environment.allowlist"
          :invalid="!!environmentErrors.cidrs"
        >
          <Field.Label>{{ copy.cidrs }}</Field.Label>
          <Textarea
            v-model="environment.cidrs"
            :rows="3"
            :placeholder="cidrPlaceholder"
            :disabled="environmentSubmitting"
            @update:model-value="environmentErrors.cidrs = ''"
          />
          <Field.Error v-if="environmentErrors.cidrs">{{ environmentErrors.cidrs }}</Field.Error>
          <Field.Description v-else>{{ copy.cidrsHint }}</Field.Description>
        </Field>
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.branchTracking"
      :hint="copy.branchTrackingHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <Field.Label>
          <Field
            orientation="horizontal"
            :disabled="environmentSubmitting"
          >
            <Switch
              v-model="environment.branchTracking"
              @update:model-value="environmentErrors.branchMatch = ''"
            />
            <Field.Content>
              <Field.Title>{{ copy.branchTracking }}</Field.Title>
              <Field.Description>{{ copy.branchTrackingDescription }}</Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>
        <template v-if="environment.branchTracking">
          <Field>
            <Field.Label for="environment-branch-mode">{{ copy.mode }}</Field.Label>
            <Select
              :options="BRANCH_MODES"
              v-model="environment.branchMode"
              size="large"
              class="w-full"
              :disabled="environmentSubmitting"
              :display-value="branchModeLabel"
            >
              <Select.Trigger
                id="environment-branch-mode"
                aria-describedby="environment-branch-mode-helper"
              />
              <Select.Content />
            </Select>
            <FieldDescription id="environment-branch-mode-helper">{{
              copy.branchModeHint
            }}</FieldDescription>
          </Field>
          <Field
            required
            :invalid="!!environmentErrors.branchMatch"
          >
            <Field.Label>{{ copy.branchMatch }}</Field.Label>
            <Input
              v-model="environment.branchMatch"
              size="large"
              :placeholder="branchPlaceholder"
              autocomplete="off"
              :spellcheck="false"
              :disabled="environmentSubmitting"
              @update:model-value="environmentErrors.branchMatch = ''"
            />
            <Field.Description>{{
              environmentErrors.branchMatch || copy.branchMatchHint
            }}</Field.Description>
          </Field>
        </template>
      </div>
    </SettingsGroup>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="environmentGuard"
    data-testid="environment-unsaved-changes-dialog"
  />
</template>
