<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import Wizard from '@aziontech/ui/wizard'
  import { computed, reactive, ref, watch } from 'vue'

  import { listFieldsFor, typeOptions } from './create-wizard.access-list'
  import { samplePolicies } from './create-wizard.sample'
  import type {
    CreateWizardPolicy,
    CreateWizardStage,
    CreateWizardStep,
    CreateWizardSubmission,
    CreateWizardValues
  } from './create-wizard.types'
  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'
  import ModuleStep from './create-wizard-module-step.vue'
  import PipelineStep from './create-wizard-pipeline-step.vue'
  import PolicyPickerStep from './create-wizard-policy-picker-step.vue'
  import ReviewStep from './create-wizard-review-step.vue'
  import WizardFrame from './create-wizard-wizard-frame.vue'

  export type {
    CreateWizardListType,
    CreateWizardPolicy,
    CreateWizardStage,
    CreateWizardStageStatus,
    CreateWizardStep,
    CreateWizardSubmission,
    CreateWizardValues
  } from './create-wizard.types'

  /** The wizard's own copy; any key replaces the English default. */
  export type CreateWizardLabels = Partial<WizardCopy>

  export interface CreateWizardProps {
    /** The policies to pick from. Left out, the sample renders. */
    policies?: CreateWizardPolicy[]
    /** The step the wizard opens on. */
    defaultStep?: CreateWizardStep
    /** The policy already picked; empty, Where it runs waits for an answer. */
    defaultPolicy?: string
    /** The values the form starts from. */
    defaultValues?: Partial<CreateWizardValues>
    /** The create request is in flight; the submit spins and the wizard locks. */
    loading?: boolean
    /** Why the create request failed, shown in an error toast with Try again. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CreateWizardLabels
    /** Where the list breadcrumb links. */
    listHref?: string
    /** Where the brand in the header links. */
    homeHref?: string
    /** The provisioning stages; when given, the Review step shows their progress in place of the summary. */
    stages?: CreateWizardStage[]
    /** The account shown at the end of the header. Left out, the sample account shows. */
    accountName?: string
    /** Replaces the built-in message of the leave dialog. */
    leaveDescription?: string
  }

  type FieldName = 'name' | 'type' | 'items'

  interface FieldProblem {
    type: 'helper' | 'invalid' | 'required'
    message: string
  }

  interface StepDefinition {
    value: string
    title: string
    description: string
    fields: FieldName[]
  }

  const props = withDefaults(defineProps<CreateWizardProps>(), {
    policies: undefined,
    defaultStep: 'where-it-runs',
    defaultPolicy: '',
    defaultValues: () => ({}),
    loading: false,
    error: '',
    listHref: '/access-lists',
    homeHref: '/home',
    stages: () => [],
    accountName: '',
    leaveDescription: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: MouseEvent, values: CreateWizardSubmission]
    cancel: [event: MouseEvent | KeyboardEvent]
    /** Create policy was pressed in Where it runs; the page opens policy creation. */
    'create-policy': [event: MouseEvent]
  }>()

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
  const types = computed(() => typeOptions(copy.value))
  const breadcrumb = computed(() => [
    { label: copy.value.accessLists, href: props.listHref },
    { label: copy.value.title }
  ])
  const policies = computed<CreateWizardPolicy[]>(() => props.policies ?? samplePolicies)

  const current = ref<string>(props.defaultStep)
  const choice = ref(props.defaultPolicy)
  const enableModule = ref(false)
  const form = reactive<CreateWizardValues>({
    name: '',
    type: 'asn',
    items: '',
    ...props.defaultValues
  })
  const errors = reactive<Partial<Record<FieldName, FieldProblem>>>({})

  const chosenPolicy = computed(() =>
    policies.value.find((option) => option.value === choice.value)
  )
  const choiceName = computed(() => chosenPolicy.value?.label || choice.value)
  const moduleMissing = computed(() => !!choice.value && !chosenPolicy.value?.ready)

  const definitions = computed((): StepDefinition[] => [
    {
      value: 'where-it-runs',
      title: copy.value.whereTitle,
      description: copy.value.whereDescription,
      fields: []
    },
    ...(moduleMissing.value
      ? [
          {
            value: 'module',
            title: copy.value.moduleTitle,
            description: copy.value.moduleDescription(choiceName.value),
            fields: []
          }
        ]
      : []),
    {
      value: 'general',
      title: copy.value.generalTitle,
      description: copy.value.generalDescription,
      fields: ['name']
    },
    {
      value: 'settings',
      title: copy.value.settingsTitle,
      description: copy.value.settingsDescription,
      fields: ['type', 'items']
    },
    {
      value: 'review',
      title: copy.value.reviewTitle,
      description: copy.value.reviewDescription,
      fields: []
    }
  ])

  const index = computed(() =>
    Math.max(
      0,
      definitions.value.findIndex((entry) => entry.value === current.value)
    )
  )
  const stepIndex = computed({
    get: () => index.value,
    set: (position: number) => {
      const next = definitions.value[position]
      if (next) current.value = next.value
    }
  })

  const byValue = (value: string) =>
    definitions.value.find((entry) => entry.value === value) ?? definitions.value[0]

  const listField = computed(() => listFieldsFor(copy.value)[form.type])

  const validate = (fields: FieldName[]) => {
    for (const field of fields) delete errors[field]
    if (fields.includes('name') && !form.name.trim()) {
      errors.name = { type: 'required', message: copy.value.required }
    }
    if (fields.includes('items') && !form.items.trim()) {
      errors.items = { type: 'required', message: copy.value.required }
    }
    return fields.every((field) => !errors[field])
  }

  const answer = (value: string) => {
    choice.value = value
    enableModule.value = false
    stepIndex.value = 1
  }

  const entries = computed(() =>
    Array.from(
      new Set(
        form.items
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      )
    )
  )
  const typeLabel = computed(() => types.value.find((option) => option.value === form.type)?.label)
  const editStep = (value: string) => {
    current.value = value
  }

  const onNext = (event: MouseEvent, position: number) => {
    const entry = definitions.value[position]
    if (entry && !validate(entry.fields)) event.preventDefault()
  }

  const commit = (event: MouseEvent) => {
    if (props.loading) return
    if (!validate(['name', 'type', 'items'])) {
      const failed = definitions.value.find((entry) => entry.fields.some((field) => errors[field]))
      if (failed) editStep(failed.value)
      return
    }
    emit('submit', event, {
      name: form.name.trim(),
      type: form.type,
      items: entries.value.join('\n'),
      policy: choice.value,
      enableModule: moduleMissing.value && enableModule.value
    })
  }

  const guard = useLeaveGuard(
    () => ({ form, choice: choice.value, enableModule: enableModule.value }),
    {
      enabled: () => !props.loading
    }
  )

  watch(
    () => props.error,
    (message) => {
      if (!message) return
      toast.error(copy.value.createError(form.name.trim()), {
        description: message,
        action: { label: copy.value.retry, onClick: (event: MouseEvent) => commit(event) }
      })
    },
    { immediate: true }
  )
</script>

<template>
  <WizardFrame
    data-block="create/create-wizard"
    v-model="stepIndex"
    :home-href="homeHref"
    :back-label="copy.backLabel"
    :breadcrumb="breadcrumb"
    :title="copy.title"
    :description="copy.description"
    :submit-label="copy.title"
    :shortcut-label="stepIndex === definitions.length - 1 ? copy.title : copy.nextStep"
    :labels="labels"
    :loading="loading"
    :guard="guard"
    :account-name="accountName"
    :leave-description="leaveDescription"
    @next="onNext"
    @submit="commit"
    @cancel="(event: MouseEvent | KeyboardEvent) => emit('cancel', event)"
  >
    <Wizard.Step
      :title="copy.whereTitle"
      :description="byValue('where-it-runs').description"
      type="choice"
    >
      <PolicyPickerStep
        :title="copy.title"
        :policies="policies"
        :choice="choice"
        :labels="labels"
        @answer="answer"
        @create-policy="(event: MouseEvent) => emit('create-policy', event)"
      />
    </Wizard.Step>
    <Wizard.Step
      v-if="moduleMissing"
      :title="copy.moduleTitle"
      :description="copy.moduleDescription(choiceName)"
    >
      <ModuleStep
        v-model="enableModule"
        :choice="choiceName"
        :labels="labels"
      />
    </Wizard.Step>
    <Wizard.Step
      :title="copy.generalTitle"
      :description="byValue('general').description"
    >
      <section
        class="grid grid-cols-1 gap-y-(--spacing-md) [&:not(:first-of-type)]:mt-(--layout-section-gap)"
      >
        <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  required
                  :title="copy.nameTitle"
                  :description="copy.nameDescription"
                >
                  <Input
                    v-model="form.name"
                    size="large"
                    class="w-full"
                    :aria-label="copy.nameTitle"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    required
                    :invalid="errors.name?.type === 'required'"
                    :aria-describedby="errors.name ? 'create-access-list-name-message' : undefined"
                    @update:model-value="delete errors.name"
                  />
                  <FieldError
                    v-if="errors.name"
                    id="create-access-list-name-message"
                    >{{ errors.name.message }}</FieldError
                  >
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </div>
      </section>
    </Wizard.Step>
    <Wizard.Step
      :title="copy.settingsTitle"
      :description="byValue('settings').description"
    >
      <section
        class="grid grid-cols-1 gap-y-(--spacing-md) [&:not(:first-of-type)]:mt-(--layout-section-gap)"
      >
        <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  :title="copy.typeTitle"
                  variant="stacked"
                >
                  <RadioGroup
                    v-model="form.type"
                    variant="card"
                    class="w-full"
                    name="access-lists-type"
                    :aria-label="copy.typeTitle"
                  >
                    <RadioGroup.Item
                      v-for="option in types"
                      :key="option.value"
                      :value="option.value"
                      :description="option.description"
                      >{{ option.label }}</RadioGroup.Item
                    >
                  </RadioGroup>
                </SettingsRow>
                <SettingsRow
                  required
                  :title="listField.label"
                  :description="listField.helper"
                  variant="stacked"
                >
                  <Textarea
                    v-model="form.items"
                    class="w-full"
                    :rows="5"
                    :aria-label="listField.label"
                    :placeholder="listField.placeholder"
                    required
                    :invalid="errors.items?.type === 'required'"
                    :aria-describedby="
                      errors.items ? 'create-access-list-items-message' : undefined
                    "
                    @update:model-value="delete errors.items"
                  />
                  <FieldError
                    v-if="errors.items"
                    id="create-access-list-items-message"
                    >{{ errors.items.message }}</FieldError
                  >
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </div>
      </section>
    </Wizard.Step>
    <Wizard.Step
      :title="copy.reviewTitle"
      :description="byValue('review').description"
    >
      <PipelineStep
        v-if="stages.length"
        :stages="stages"
        :labels="labels"
      />
      <ReviewStep
        v-else
        :name="form.name"
        :type-label="typeLabel ?? ''"
        :list-label="listField.label"
        :entries="entries"
        :choice="choiceName"
        :module-missing="moduleMissing"
        :enable-module="enableModule"
        :labels="labels"
        @edit="editStep"
      />
    </Wizard.Step>
  </WizardFrame>
</template>
