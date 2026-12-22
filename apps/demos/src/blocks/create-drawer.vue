<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import InputGroup from '@aziontech/ui/input-group'
  import RadioGroup from '@aziontech/ui/radio-group'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { certificateForDomain } from './create-drawer.certificate-match'
  import { DRAWER_COPY, type DrawerCopy } from './create-drawer.drawer-copy'
  import { sampleCertificates, sampleConnectedEnvironments, sampleEnvironments } from './create-drawer.sample'
  import { useDrawerGuard } from './create-drawer.use-drawer-guard'
  import FormDrawer from './create-drawer-form-drawer.vue'
  import UnsavedChangesDialog from './create-drawer-unsaved-changes-dialog.vue'

  /** How an environment publishes its deployments. */
  export type CreateDrawerDeploymentPolicy = 'single_version' | 'versioned_urls'

  /** Where the domain comes from: a free platform subdomain or the account's own. */
  export type CreateDrawerDomainKind = 'free' | 'own'

  /** One environment the domain can answer in. */
  export interface CreateDrawerEnvironment {
    /** Stable value, sent in the submitted values. */
    value: string
    /** Display name. */
    label: string
    /** How the environment publishes, named in the helper text. */
    deploymentPolicy: CreateDrawerDeploymentPolicy
  }

  /** One certificate that can serve an own domain. */
  export interface CreateDrawerCertificate {
    /** Certificate id; an empty string is the free platform certificate. */
    value: string
    /** Display name. */
    label: string
    /** The host or wildcard it covers, used to preselect it for the typed address. */
    subject: string
  }

  /** The values of the form. */
  export interface CreateDrawerValues {
    /** Where the domain comes from. */
    kind: CreateDrawerDomainKind
    /** The name as typed, without the free platform suffix. */
    domain: string
    /** The chosen environment value. */
    environment: string
    /** The chosen certificate value, empty for the free platform certificate. */
    certificate: string
  }

  /** What a valid submit sends. */
  export interface CreateDrawerSubmission extends CreateDrawerValues {
    /** The full address, with the free platform suffix when it applies. */
    host: string
  }

  /** The drawer's own copy; any key replaces the English default. */
  export type CreateDrawerLabels = Partial<DrawerCopy>

  export interface CreateDrawerProps {
    /** Drawer title, trigger label and form name; empty uses the `title` key of `labels`. */
    title?: string
    /** Muted line under the title; empty uses the `intro` key of `labels`. */
    description?: string
    /** Footer button label; empty reads Add, or Save when `mode` is edit. */
    submitLabel?: string
    /** Whether the drawer adds a new item or edits one; picks the default footer label. */
    mode?: 'create' | 'edit'
    /** Values the form opens on, such as the edited domain. */
    defaultValues?: Partial<CreateDrawerValues>
    /** Opens the drawer on mount. */
    defaultOpen?: boolean
    /** Every environment of the account. Left out, the sample renders. */
    environments?: CreateDrawerEnvironment[]
    /** Environments the resource already publishes to. Left out, the sample renders. */
    connectedEnvironments?: string[]
    /** Certificates that can serve an own domain. Left out, the sample renders. */
    certificates?: CreateDrawerCertificate[]
    /** The save is in flight: the fieldset locks and the button spins. */
    loading?: boolean
    /** Why the save failed, shown in a danger alert with Try again above the footer. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreateDrawerLabels
  }

  const props = withDefaults(defineProps<CreateDrawerProps>(), {
    title: '',
    description: '',
    submitLabel: '',
    mode: 'create',
    defaultValues: () => ({}),
    defaultOpen: false,
    environments: undefined,
    connectedEnvironments: undefined,
    certificates: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreateDrawerSubmission]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  /** Set when Create environment is picked; the page opens its own Create environment drawer, and an environment it adds to environments is selected. */
  const environmentOpen = defineModel<boolean>('environmentOpen', { default: false })

  defineSlots<{
    /** Replaces the Add button; call open to show the drawer. */
    trigger(props: { open: () => void }): unknown
  }>()

  if (props.defaultOpen) open.value = true

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const platformSuffix = '.azion.app'
  const drawerTitle = computed(() => props.title || copy.value.title)

  const environmentSelectOpen = ref(false)

  const environmentOptions = computed(() => props.environments ?? sampleEnvironments)
  const resourceEnvironments = computed(
    () => props.connectedEnvironments ?? sampleConnectedEnvironments
  )
  const certificateOptions = computed(() => props.certificates ?? sampleCertificates)
  const policyLabels = computed<Record<CreateDrawerDeploymentPolicy, string>>(() => ({
    single_version: copy.value.policySingle,
    versioned_urls: copy.value.policyVersioned
  }))
  const kindOptions = computed(() => [
    { value: 'free', label: copy.value.kindFree, description: copy.value.kindFreeDescription },
    { value: 'own', label: copy.value.kindOwn, description: copy.value.kindOwnDescription }
  ])

  const initialForm = (): CreateDrawerValues => ({
    kind: 'free',
    domain: '',
    environment: '',
    certificate: '',
    ...props.defaultValues
  })
  const form = reactive(initialForm())
  const errors = reactive({ domain: '', environment: '' })
  const certificateTouched = ref(Boolean(form.certificate))
  let ownCertificate = form.certificate
  let awaitingEnvironment = false

  const openDrawer = () => {
    open.value = true
  }

  const environmentLabel = (value: string) =>
    environmentOptions.value.find((option) => option.value === value)?.label ?? ''
  const certificateLabel = (value: string) =>
    certificateOptions.value.find((option) => option.value === value)?.label ?? ''

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(errors, { domain: '', environment: '' })
    Object.assign(form, initialForm())
    certificateTouched.value = Boolean(form.certificate)
    ownCertificate = form.certificate
    awaitingEnvironment = false
    nextTick(() => guard.commit())
  })

  const fullDomain = computed(() => {
    const name = form.domain.trim()
    if (!name) return ''
    return form.kind === 'free' ? `${name}.azion.app` : name
  })

  watch(
    () => [fullDomain.value, form.kind],
    ([host = '', kind]) => {
      if (kind === 'free') {
        form.certificate = ''
        return
      }
      if (certificateTouched.value) {
        form.certificate = ownCertificate
        return
      }
      form.certificate = certificateForDomain(certificateOptions.value, host)
    },
    { immediate: true }
  )

  const onCertificate = (value: string) => {
    certificateTouched.value = true
    ownCertificate = value
    form.certificate = value
  }

  const certificateHint = computed(() => {
    if (!form.certificate) return copy.value.certificateFree
    const name = certificateLabel(form.certificate)
    return certificateTouched.value
      ? copy.value.certificateChosen(name)
      : copy.value.certificateMatched(name)
  })

  const chosen = computed(() =>
    environmentOptions.value.find((option) => option.value === form.environment)
  )

  const joinsResource = computed(
    () => Boolean(form.environment) && !resourceEnvironments.value.includes(form.environment)
  )

  const environmentHint = computed(() => {
    if (!chosen.value) return copy.value.environmentPick
    const policy = policyLabels.value[chosen.value.deploymentPolicy]
    return joinsResource.value
      ? copy.value.environmentJoins(chosen.value.label, policy)
      : copy.value.environmentPublishes(chosen.value.label, policy)
  })

  const onCreateEnvironment = () => {
    awaitingEnvironment = true
    environmentOpen.value = true
  }

  const onEnvironmentModel = (value: string) => {
    form.environment = value
    errors.environment = ''
  }

  watch(environmentOptions, (next, previous) => {
    const added = next.find((option) => !previous.some((entry) => entry.value === option.value))
    if (!added || !open.value || !awaitingEnvironment) return
    awaitingEnvironment = false
    form.environment = added.value
    errors.environment = ''
  })

  const { guard, onOpenChange } = useDrawerGuard({
    open,
    busy: () => props.loading,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const validate = () => {
    errors.domain = form.domain.trim() ? '' : copy.value.required
    errors.environment = form.environment ? '' : copy.value.required
    return !errors.domain && !errors.environment
  }

  const submit = (event: Event) => {
    if (props.loading) return
    if (!validate()) return
    emit('submit', event, { ...form, host: fullDomain.value })
  }
</script>

<template>
  <slot
    name="trigger"
    :open="openDrawer"
  >
    <Button
      type="button"
      :label="drawerTitle"
      variant="outline"
      size="medium"
      icon="az az-plus"
      class="w-full md:max-w-fit"
      @click="openDrawer"
    />
  </slot>

  <FormDrawer
    data-block="create/create-drawer"
    :open="open"
    :title="drawerTitle"
    :description="description || copy.intro"
    :submit-label="submitLabel"
    :mode="mode"
    :shortcut-label="submitLabel || drawerTitle"
    :labels="labels"
    :busy="loading"
    @update:open="onOpenChange"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.environment"
      :hint="copy.environmentHint"
    >
      <Field
        required
        :invalid="!!errors.environment"
      >
        <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
          <Field.Label for="domain-environment">{{ copy.environment }}</Field.Label>
        </div>
        <Select
          v-model:open="environmentSelectOpen"
          :model-value="form.environment"
          size="large"
          class="w-full"
          :placeholder="copy.selectEnvironment"
          :disabled="loading"
          :invalid="!!errors.environment"
          :display-value="environmentLabel"
          @update:model-value="onEnvironmentModel"
        >
          <Select.Trigger id="domain-environment" />
          <Select.Content
            :action-label="copy.createEnvironment"
            @action="onCreateEnvironment"
          >
            <Select.Item
              v-for="option in environmentOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </Select.Item>
          </Select.Content>
        </Select>
        <Field.Error v-if="errors.environment">{{ errors.environment }}</Field.Error>
        <Field.Description v-else>{{ environmentHint }}</Field.Description>
      </Field>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.domain"
      :hint="copy.domainHint"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
        <fieldset class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
          <Field.Legend type="label">{{ copy.domainSource }}</Field.Legend>
          <RadioGroup
            v-model="form.kind"
            variant="card"
            name="domain-kind"
            :aria-label="copy.domainSource"
            :disabled="loading"
          >
            <RadioGroup.Item
              v-for="option in kindOptions"
              :key="option.value"
              :value="option.value"
              :description="option.description"
              >{{ option.label }}</RadioGroup.Item
            >
          </RadioGroup>
        </fieldset>

        <Field
          :disabled="loading"
          required
          :invalid="!!errors.domain"
        >
          <Field.Label>{{ copy.domain }}</Field.Label>
          <InputGroup
            size="large"
            dir="ltr"
          >
            <InputGroup.Input
              v-model="form.domain"
              :placeholder="copy.domainPlaceholder"
              @update:model-value="errors.domain = ''"
            />
            <InputGroup.Addon v-if="form.kind === 'free'">{{ platformSuffix }}</InputGroup.Addon>
          </InputGroup>
          <Field.Error v-if="errors.domain">{{ errors.domain }}</Field.Error>
        </Field>

        <template v-if="form.kind === 'own'">
          <Field>
            <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
              <Field.Label for="domain-certificate">{{ copy.certificate }}</Field.Label>
            </div>
            <Select
              :options="certificateOptions"
              :model-value="form.certificate"
              size="large"
              class="w-full"
              :disabled="loading"
              :display-value="certificateLabel"
              @update:model-value="onCertificate"
            >
              <Select.Trigger
                id="domain-certificate"
                aria-describedby="domain-certificate-helper"
              />
              <Select.Content />
            </Select>
            <FieldDescription id="domain-certificate-helper">{{
              certificateHint
            }}</FieldDescription>
          </Field>
        </template>

        <Alert
          severity="info"
          :label="copy.platformDomainNote"
        />
      </div>
    </SettingsGroup>
    <template #alert>
      <div
        v-if="error"
        class="px-(--spacing-lg) pb-(--spacing-sm)"
        data-testid="create-drawer__save-error"
      >
        <Alert
          severity="danger"
          :label="error"
          :action-label="copy.retry"
          @action="submit"
        />
      </div>
    </template>
  </FormDrawer>

  <UnsavedChangesDialog
    data-block="create/create-drawer"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
