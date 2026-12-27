<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { computed, reactive, ref } from 'vue'

  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import { useCreateForm } from '../use-create-form'
  import CreationFrame from './creation-frame.vue'

  interface MarkOption {
    value: string
    label: string
    ariaLabel: string
    colors: string[]
  }

  interface ExtraQuestion {
    key: 'companySize' | 'industry'
    label: string
    options: { value: string; label: string }[]
  }

  /** The organization Create organization sends. */
  export interface CreateOrganizationValues {
    /** The organization's name. */
    name: string
    /** The mark color: orange, yellow, red, green, blue or gray. */
    mark: string
    /** The name of its first workspace. */
    workspace: string
    /** The company size band, empty when not answered. */
    companySize: string
    /** The industry, empty when not answered. */
    industry: string
  }

  /** The person who owns the new organization. */
  export interface CreateOrganizationOwner {
    /** Full name. */
    name: string
    /** Email address. */
    email: string
  }

  export interface CreateOrganizationFormProps {
    /** The signed-in user, who owns the new organization; left out, the Owner section is hidden. */
    owner?: CreateOrganizationOwner
    /** Names of the organizations the user already belongs to; one of them is refused on submit. */
    takenNames?: string[]
    /** The create request is in flight: the form locks and Save spins. */
    loading?: boolean
    /** Why the create request failed, shown in an inline error with Try again under the page title. */
    error?: string
    /** The signed-in account, the avatar label; empty shows a neutral avatar. */
    account?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<CreateOrganizationFormProps>(), {
    owner: undefined,
    takenNames: () => [],
    loading: false,
    error: '',
    account: '',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreateOrganizationValues]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.organizations },
    { label: copy.value.createOrganization }
  ])

  const mark = (value: string, label: string, colors: string[]): MarkOption => ({
    value,
    label,
    ariaLabel: copy.value.markLabel(label),
    colors
  })

  const MARKS = computed<MarkOption[]>(() => [
    mark('orange', copy.value.markOrange, [
      'var(--primary)',
      'var(--warning)',
      'var(--brand-blue)'
    ]),
    mark('yellow', copy.value.markYellow, [
      'var(--warning-border)',
      'var(--warning)',
      'var(--warning-foreground)'
    ]),
    mark('red', copy.value.markRed, [
      'var(--danger-border)',
      'var(--danger)',
      'var(--danger-foreground)'
    ]),
    mark('green', copy.value.markGreen, [
      'var(--success-border)',
      'var(--success)',
      'var(--success-foreground)'
    ]),
    mark('blue', copy.value.markBlue, ['var(--info-border)', 'var(--info)', 'var(--accent)']),
    mark('gray', copy.value.markGray, [
      'var(--border-strong)',
      'var(--text-muted)',
      'var(--text-default)'
    ])
  ])

  const EXTRA = computed<ExtraQuestion[]>(() => [
    {
      key: 'companySize',
      label: copy.value.companySize,
      options: [
        { value: '1-10', label: copy.value.size1to10 },
        { value: '11-50', label: copy.value.size11to50 },
        { value: '51-200', label: copy.value.size51to200 },
        { value: '201-1000', label: copy.value.size201to1000 },
        { value: '1000+', label: copy.value.sizeOver1000 }
      ]
    },
    {
      key: 'industry',
      label: copy.value.industry,
      options: [
        { value: 'ecommerce', label: copy.value.industryEcommerce },
        { value: 'financial', label: copy.value.industryFinancial },
        { value: 'media', label: copy.value.industryMedia },
        { value: 'saas', label: copy.value.industrySaas },
        { value: 'gaming', label: copy.value.industryGaming },
        { value: 'other', label: copy.value.industryOther }
      ]
    }
  ])

  const form = reactive({
    name: '',
    mark: 'orange',
    workspace: copy.value.defaultWorkspace,
    companySize: '',
    industry: ''
  })
  const errors = reactive<{
    name: string
    nameKind: 'helper' | 'invalid' | 'required'
    workspace: string
  }>({ name: '', nameKind: 'required', workspace: '' })
  const advancedOpen = ref(false)

  const initials = (value: string) =>
    value
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase()

  const previewName = computed(() => form.name.trim() || copy.value.newOrganization)
  const markColors = computed(
    () => (MARKS.value.find((option) => option.value === form.mark) ?? MARKS.value[0])?.colors ?? []
  )
  const optionLabel = (question: ExtraQuestion) => (value: string) =>
    question.options.find((option) => option.value === value)?.label ?? ''

  const validate = () => {
    const name = form.name.trim()
    if (!name) {
      errors.nameKind = 'required'
      errors.name = copy.value.required
    } else if (props.takenNames.some((org) => org.toLowerCase() === name.toLowerCase())) {
      errors.nameKind = 'invalid'
      errors.name = copy.value.organizationNameTaken
    } else {
      errors.name = ''
    }
    errors.workspace = form.workspace.trim() ? '' : copy.value.required
    return !errors.name && !errors.workspace
  }

  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, attempt, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => form,
    formEl,
    shortcutLabel: () => copy.value.createOrganization,
    copy,
    validate,
    loading: () => props.loading,
    error: () => props.error,
    onSubmit: (event) =>
      emit('submit', event, { ...form, name: form.name.trim(), workspace: form.workspace.trim() }),
    onCancel: (event) => emit('cancel', event)
  })

  useEntryFocus(() => nameEl.value?.focus())

  const HEADER_PREVIEW_CLASS =
    'inline-flex min-w-0 max-w-(--container-3xs) items-center gap-(--spacing-xs) self-start rounded-(--shape-button) border border-(--border-default) bg-(--bg-canvas) px-(--spacing-xs) ' +
    'py-(--spacing-2xs)'
</script>

<template>
  <CreationFrame
    :home-href="homeHref"
    data-block="create/create-page"
    :back-label="copy.backToConsole"
    :breadcrumb="breadcrumb"
    :account-label="account || initials(owner?.name ?? '')"
    :title="copy.createOrganization"
    :description="copy.organizationDescription"
    title-id="create-organization-title"
    :submit-label="copy.save"
    :submitting="submitting"
    :failure="failure"
    :attempt="attempt"
    :failure-title="copy.organizationError"
    :labels="labels"
    lock-cancel
    :submit-button="submitButton"
    :guard="guard"
    :bind-form="(element) => (formEl = element)"
    @leave="leave"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.general"
      :hint="copy.organizationGeneralHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              stackable
              :title="copy.nameTitle"
              :description="copy.organizationNameDescription"
            >
              <Field :invalid="!!errors.name">
                <Input
                  ref="nameEl"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  :aria-label="copy.nameTitle"
                  :placeholder="copy.organizationNamePlaceholder"
                  autocomplete="off"
                  :disabled="submitting"
                  required
                  @update:model-value="errors.name = ''"
                />
                <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
              </Field>
            </SettingsRow>
            <SettingsRow
              :title="copy.mark"
              :description="copy.markDescription"
              variant="stacked"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-md)">
                <div
                  class="w-full [&>[role=radiogroup]]:grid! [&>[role=radiogroup]]:grid-cols-3! sm:[&>[role=radiogroup]]:grid-cols-6!"
                >
                  <RadioGroup
                    v-model="form.mark"
                    variant="card"
                    orientation="horizontal"
                    :options="MARKS"
                    :disabled="submitting"
                    :aria-label="copy.organizationMark"
                    class="w-full"
                    data-testid="create-organization__marks"
                  >
                    <template #option="{ option }">
                      <span class="flex flex-col items-start gap-(--spacing-xs)">
                        <Avatar
                          :label="previewName"
                          :alt="option.label"
                          :colors="option.colors"
                          pattern="marble"
                          size="medium"
                          variant="square"
                        />
                        <span class="text-body-xs text-(--text-muted)">{{ option.label }}</span>
                      </span>
                    </template>
                  </RadioGroup>
                </div>
                <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
                  <p class="m-0 text-label-sm text-(--text-muted)">{{ copy.inTheHeader }}</p>
                  <span
                    :class="HEADER_PREVIEW_CLASS"
                    data-testid="create-organization__preview"
                  >
                    <span
                      aria-hidden="true"
                      class="inline-flex shrink-0"
                    >
                      <Avatar
                        :label="previewName"
                        :colors="markColors"
                        pattern="marble"
                        size="small"
                        variant="square"
                      />
                    </span>
                    <span class="min-w-0 truncate text-label-sm text-(--text-default)">
                      {{ previewName }}
                    </span>
                  </span>
                </div>
              </div>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      v-if="owner"
      :label="copy.owner"
      :hint="copy.ownerHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <Item size="small">
              <Item.Media>
                <Avatar
                  :label="initials(owner.name)"
                  :alt="owner.name"
                  size="medium"
                  variant="square"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>{{ owner.name }}</Item.Title>
                <Item.Description>{{ owner.email }}</Item.Description>
              </Item.Content>
              <Item.Actions>
                <Tag
                  :label="copy.owner"
                  variant="primary"
                  size="medium"
                  icon="az az-key"
                />
                <StatusIndicator
                  :label="copy.active"
                  severity="success"
                />
              </Item.Actions>
            </Item>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.firstWorkspace"
      :hint="copy.workspaceHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              stackable
              :title="copy.nameTitle"
              :description="copy.workspaceDescription"
            >
              <Field :invalid="!!errors.workspace">
                <Input
                  v-model="form.workspace"
                  size="large"
                  class="w-full"
                  :aria-label="copy.workspaceName"
                  :placeholder="copy.defaultWorkspace"
                  autocomplete="off"
                  :disabled="submitting"
                  required
                  @update:model-value="errors.workspace = ''"
                />
                <Field.Error v-if="errors.workspace">{{ errors.workspace }}</Field.Error>
              </Field>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      v-model:open="advancedOpen"
      :label="copy.advanced"
      :hint="copy.organizationAdvancedHint"
      icon="az az-settings"
      collapsible
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              stackable
              v-for="question in EXTRA"
              :key="question.key"
              :title="question.label"
            >
              <Select
                :options="question.options"
                v-model="form[question.key]"
                size="large"
                :placeholder="copy.selectOption"
                :disabled="submitting"
                :display-value="optionLabel(question)"
              >
                <Select.Trigger
                  class="w-full"
                  :aria-label="question.label"
                />
                <Select.Content />
              </Select>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>
  </CreationFrame>
</template>
