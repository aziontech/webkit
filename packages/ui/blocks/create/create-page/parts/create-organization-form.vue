<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, reactive, ref } from 'vue'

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

  export interface CreateOrganizationFormProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<CreateOrganizationFormProps>(), { labels: () => ({}) })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.organizations },
    { label: copy.value.createOrganization }
  ])
  const OWNER = { name: 'Jane Doe', email: 'jane.doe@example.com' }
  const EXISTING_ORGANIZATIONS = ['Acme Inc.', 'Acme Labs']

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
  }>({
    name: '',
    nameKind: 'required',
    workspace: ''
  })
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
    () => (MARKS.value.find((option) => option.value === form.mark) ?? MARKS.value[0]).colors
  )
  const optionLabel = (question: ExtraQuestion) => (value: string) =>
    question.options.find((option) => option.value === value)?.label ?? ''

  const validate = () => {
    const name = form.name.trim()
    if (!name) {
      errors.nameKind = 'required'
      errors.name = copy.value.required
    } else if (EXISTING_ORGANIZATIONS.some((org) => org.toLowerCase() === name.toLowerCase())) {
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

  const { guard, failure, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => form,
    formEl,
    shortcutLabel: () => copy.value.createOrganization,
    copy,
    validate,
    onCreated: () =>
      toast.success(copy.value.created(form.name.trim()), {
        description: copy.value.organizationCreated(form.workspace.trim())
      })
  })

  onMounted(() => nameEl.value?.focus())

  const HEADER_PREVIEW_CLASS =
    'inline-flex min-w-0 max-w-(--container-3xs) items-center gap-(--spacing-xs) self-start rounded-(--shape-button) border border-(--border-muted) bg-(--bg-canvas) px-(--spacing-xs) ' +
    'py-(--spacing-2xs)'
</script>

<template>
  <CreationFrame
    :back-label="copy.backToConsole"
    :breadcrumb="breadcrumb"
    :account-label="initials(OWNER.name)"
    :title="copy.createOrganization"
    :description="copy.organizationDescription"
    title-id="create-organization-title"
    :submit-label="copy.save"
    :submitting="submitting"
    :failure="failure"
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
                :invalid="!!errors.name"
                :aria-describedby="errors.name ? 'create-organization-name-message' : undefined"
                @update:model-value="errors.name = ''"
              />
              <FieldError
                v-if="errors.name"
                id="create-organization-name-message"
                >{{ errors.name }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              :title="copy.mark"
              :description="copy.markDescription"
              variant="stacked"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-md)">
                <div
                  class="w-full [&>[role=radiogroup]]:grid! [&>[role=radiogroup]]:grid-cols-3 sm:[&>[role=radiogroup]]:grid-cols-6"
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
                      <span class="flex flex-col items-center gap-(--spacing-xs)">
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
      :label="copy.owner"
      :hint="copy.ownerHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <Item size="small">
              <Item.Media>
                <Avatar
                  :label="initials(OWNER.name)"
                  :alt="OWNER.name"
                  size="medium"
                  variant="square"
                />
              </Item.Media>
              <Item.Content>
                <Item.Title>{{ OWNER.name }}</Item.Title>
                <Item.Description>{{ OWNER.email }}</Item.Description>
              </Item.Content>
              <Item.Actions>
                <Tag
                  :label="copy.owner"
                  variant="primary"
                  size="medium"
                  icon="az az-key"
                />
                <Tag
                  :label="copy.active"
                  severity="success"
                  size="medium"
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
              <Input
                v-model="form.workspace"
                size="large"
                class="w-full"
                :aria-label="copy.workspaceName"
                :placeholder="copy.defaultWorkspace"
                autocomplete="off"
                :disabled="submitting"
                required
                :invalid="!!errors.workspace"
                :aria-describedby="
                  errors.workspace ? 'create-organization-workspace-message' : undefined
                "
                @update:model-value="errors.workspace = ''"
              />
              <FieldError
                v-if="errors.workspace"
                id="create-organization-workspace-message"
                >{{ errors.workspace }}</FieldError
              >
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
