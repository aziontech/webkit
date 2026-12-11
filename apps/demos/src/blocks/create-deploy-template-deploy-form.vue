<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Kbd from '@aziontech/ui/kbd'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, onMounted, reactive, ref } from 'vue'

  import {
    type DeployFormSetting,
    type DeployFormVariable,
    sampleBuildSettings,
    sampleScopes,
    sampleSettings,
    sampleTemplate,
    sampleVariables
  } from './create-deploy-template.sample'
  import CreateDeployTemplate, { type DeployTemplateTemplate } from './create-deploy-template.vue'
  import BuildPresetField from './create-deploy-template-build-preset-field.vue'
  import DeployHeading from './create-deploy-template-deploy-heading.vue'
  import DeployVariableField from './create-deploy-template-deploy-variable-field.vue'
  import DiscardDialog from './create-deploy-template-discard-dialog.vue'

  /** What Deploy hands the page once every required value is filled. */
  export interface DeployFormSubmission {
    /** The Git account the repository is created in. */
    scope: string
    /** The repository the template is cloned into. */
    repoName: string
    /** The repository is public. */
    isPublic: boolean
    /** The build preset; empty when the form shows none. */
    preset: string
    /** Every setting, build setting and variable value, by name. */
    values: Record<string, string>
  }

  export interface DeployFormProps {
    /** The way the page was reached, the first crumb. Left out, the page's own. */
    crumb?: string
    /** The template or repository to deploy. Left out, the sample template renders. */
    template?: DeployTemplateTemplate
    /** The scope the Scope select starts on. */
    defaultScope?: string
    /** The repository name the field starts with. */
    defaultRepoName?: string
    /** The template's own settings; an empty list hides the Template settings group. Left out, the sample renders. */
    settings?: DeployFormSetting[]
    /** The environment variables the template asks for; an empty list hides their group. Left out, the sample renders. */
    variables?: DeployFormVariable[]
    /** Shows the Build preset select in Build and output settings. */
    showPreset?: boolean
    /** The preset found in the project, the one the select starts on. */
    detectedPreset?: string
    /** Starts as the form looks after Deploy was pressed: each missing value is flagged. */
    defaultSubmitted?: boolean
    /** Opens Build and output settings from the start. */
    defaultBuildOpen?: boolean
    /** The template settings are loading: Skeleton bands stand in for them and Deploy is disabled. */
    loading?: boolean
    /** The signed-in account, the avatar label. Left out, the sample renders. */
    account?: string
    /** Photo URL of the signed-in account; replaces the initials. */
    accountSrc?: string
  }

  const props = withDefaults(defineProps<DeployFormProps>(), {
    crumb: undefined,
    template: undefined,
    defaultScope: 'jane-doe',
    defaultRepoName: 'nuxt-ecommerce',
    settings: undefined,
    variables: undefined,
    showPreset: false,
    detectedPreset: '',
    defaultSubmitted: false,
    defaultBuildOpen: false,
    loading: false,
    account: undefined,
    accountSrc: ''
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed and leaving was confirmed. */
    back: [event: MouseEvent | KeyboardEvent]
    /** Deploy was pressed with every required value filled. */
    deploy: [event: MouseEvent | KeyboardEvent, submission: DeployFormSubmission]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
  }>()

  const slots = defineSlots<{
    /** Replaces the form under the preview card once the page took over, such as the build logs after Deploy. */
    default?(): unknown
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const settings = computed(() => props.settings ?? sampleSettings)
  const variables = computed(() => props.variables ?? sampleVariables)
  const templateName = computed(() => (props.template ?? sampleTemplate).name)

  const scope = ref(props.defaultScope)
  const repoName = ref(props.defaultRepoName)
  const isPublic = ref(true)
  const preset = ref(props.detectedPreset)
  const values = reactive<Record<string, string>>({
    ...Object.fromEntries(settings.value.map((field) => [field.name, field.defaultValue])),
    ...Object.fromEntries(sampleBuildSettings.map((field) => [field.name, field.defaultValue])),
    ...Object.fromEntries(variables.value.map((field) => [field.name, '']))
  })
  const submitted = ref(props.defaultSubmitted)
  const buildOpen = ref<string | null>(props.defaultBuildOpen ? 'build' : null)
  const variablesOpen = ref<string | null>('variables')

  const guard = useUnsavedChanges(() => ({
    scope: scope.value,
    repoName: repoName.value,
    isPublic: isPublic.value,
    preset: preset.value,
    values
  }))

  const onLeave = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) emit('back', event)
  }

  const isMissing = (field: { name: string; required: boolean }) =>
    field.required && !(values[field.name] || '').trim()

  const errorOf = (field: {
    name: string
    required: boolean
    label?: string
    variable?: string
  }) => (submitted.value && isMissing(field) ? `${field.label ?? field.variable} is required.` : '')

  const panelEl = ref<HTMLElement | null>(null)

  const repoNameError = computed(() =>
    submitted.value && !repoName.value.trim() ? 'Repository name is required.' : ''
  )

  const complete = computed(
    () =>
      Boolean(repoName.value.trim()) &&
      ![...settings.value, ...sampleBuildSettings, ...variables.value].some(isMissing)
  )

  const deploy = (event: MouseEvent | KeyboardEvent) => {
    submitted.value = true
    if (sampleBuildSettings.some(isMissing)) buildOpen.value = 'build'
    if (variables.value.some(isMissing)) variablesOpen.value = 'variables'
    if (!complete.value) {
      focusFirstInvalid(panelEl.value)
      return
    }
    guard.commit()
    emit('deploy', event, {
      scope: scope.value,
      repoName: repoName.value.trim(),
      isPublic: isPublic.value,
      preset: preset.value,
      values: { ...values }
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Deploy',
    group: 'Page',
    element: panelEl,
    when: () => !props.loading && !slots.default,
    handler: deploy
  })

  onMounted(() =>
    panelEl.value
      ?.querySelector<HTMLElement>(
        '[role="combobox"], input:not([type="hidden"]), textarea, select'
      )
      ?.focus()
  )
</script>

<template>
  <CreateDeployTemplate
    :crumb="crumb"
    :template="template"
    :account="account"
    :account-src="accountSrc"
    @back="onLeave"
  >
    <slot>
      <div
        ref="panelEl"
        data-phase="form"
        class="flex w-full flex-col items-center gap-(--spacing-xl)"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex flex-col gap-(--spacing-lg)">
              <DeployHeading />

              <div class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2">
                <Field>
                  <Field.Label>Scope</Field.Label>
                  <Select
                    :options="sampleScopes"
                    v-model="scope"
                    size="large"
                    placeholder="Select a scope"
                  >
                    <Select.Trigger>
                      <template #leading>
                        <i
                          class="az az-github leading-none"
                          aria-hidden="true"
                        />
                      </template>
                    </Select.Trigger>
                    <Select.Content />
                  </Select>
                </Field>

                <Field
                  required
                  :invalid="Boolean(repoNameError)"
                >
                  <Field.Label for="repoName">{{
                    isPublic ? 'Public repository name' : 'Private repository name'
                  }}</Field.Label>
                  <InputGroupRoot
                    size="large"
                    :invalid="Boolean(repoNameError)"
                  >
                    <InputGroupInput
                      id="repoName"
                      v-model="repoName"
                      placeholder="my-repository"
                    />
                    <InputGroupAddon>
                      <Tooltip
                        :content="
                          isPublic
                            ? 'Anyone can see the code. Turn it off to keep the repository private.'
                            : 'Only people you give access can see the code.'
                        "
                      >
                        <Switch
                          v-model="isPublic"
                          variant="privacy"
                          aria-label="Public repository"
                        />
                      </Tooltip>
                    </InputGroupAddon>
                  </InputGroupRoot>
                  <Field.Error v-if="repoNameError">{{ repoNameError }}</Field.Error>
                </Field>
              </div>

              <Transition
                mode="out-in"
                enter-active-class="animate-content-enter motion-reduce:animate-none"
              >
                <div
                  v-if="loading"
                  class="flex flex-col gap-(--spacing-lg)"
                  aria-busy="true"
                >
                  <div
                    v-for="row in 3"
                    :key="row"
                    class="flex flex-col gap-(--spacing-xs)"
                    aria-hidden="true"
                  >
                    <Skeleton
                      width="30%"
                      height="var(--size-4)"
                    />
                    <Skeleton height="var(--size-10)" />
                    <Skeleton
                      width="55%"
                      height="var(--size-3)"
                    />
                  </div>
                  <span
                    class="sr-only"
                    role="status"
                  >
                    Loading the template settings.
                  </span>
                </div>
                <div
                  v-else
                  class="flex flex-col gap-(--spacing-lg)"
                >
                  <template v-if="settings.length">
                    <h3 class="text-heading-2xs text-(--text-default)">Template settings</h3>
                    <div class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2">
                      <Field
                        v-for="field in settings"
                        :key="field.name"
                        :required="field.required"
                        :invalid="Boolean(errorOf(field))"
                      >
                        <Field.Label>{{ field.label }}</Field.Label>
                        <Input
                          v-model="values[field.name]"
                          size="large"
                          :placeholder="field.placeholder"
                        />
                        <Field.Error v-if="errorOf(field)">{{ errorOf(field) }}</Field.Error>
                        <Field.Description v-else-if="field.description">{{
                          field.description
                        }}</Field.Description>
                      </Field>
                    </div>
                  </template>

                  <div class="flex flex-col gap-(--spacing-xs)">
                    <div
                      class="overflow-hidden rounded-(--shape-card) border border-(--border-default)"
                    >
                      <div class="-mb-px">
                        <Accordion
                          v-model="buildOpen"
                          type="single"
                          collapsible
                          size="large"
                          icon-position="leading"
                        >
                          <Accordion.Item value="build">
                            <Accordion.Trigger>
                              <span class="text-label-sm text-(--text-default)"
                                >Build and output settings</span
                              >
                            </Accordion.Trigger>
                            <Accordion.Content>
                              <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                                <BuildPresetField
                                  v-if="showPreset"
                                  v-model="preset"
                                  :detected-preset="detectedPreset"
                                />
                                <div
                                  class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2"
                                >
                                  <Field
                                    v-for="field in sampleBuildSettings"
                                    :key="field.name"
                                    :required="field.required"
                                    :invalid="Boolean(errorOf(field))"
                                  >
                                    <Field.Label>{{ field.label }}</Field.Label>
                                    <Input
                                      v-model="values[field.name]"
                                      size="large"
                                      :placeholder="field.placeholder"
                                    />
                                    <Field.Error v-if="errorOf(field)">{{
                                      errorOf(field)
                                    }}</Field.Error>
                                    <Field.Description v-else-if="field.description">{{
                                      field.description
                                    }}</Field.Description>
                                  </Field>
                                </div>
                              </div>
                            </Accordion.Content>
                          </Accordion.Item>
                        </Accordion>
                      </div>
                    </div>
                    <div
                      v-if="variables.length"
                      class="overflow-hidden rounded-(--shape-card) border border-(--border-default)"
                    >
                      <div class="-mb-px">
                        <Accordion
                          v-model="variablesOpen"
                          type="single"
                          collapsible
                          size="large"
                          icon-position="leading"
                        >
                          <Accordion.Item value="variables">
                            <Accordion.Trigger>
                              <span class="text-label-sm text-(--text-default)"
                                >Environment variables</span
                              >
                            </Accordion.Trigger>
                            <Accordion.Content>
                              <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                                <DeployVariableField
                                  v-for="field in variables"
                                  :key="field.name"
                                  v-model="values[field.name]"
                                  :field="field"
                                  :error="errorOf(field)"
                                />
                                <p class="text-body-xs text-(--text-muted)">
                                  These values are passed to the build of {{ templateName }}.
                                </p>
                              </div>
                            </Accordion.Content>
                          </Accordion.Item>
                        </Accordion>
                      </div>
                    </div>
                  </div>
                </div>
              </Transition>
            </div>
          </template>

          <template #footer>
            <Button
              v-if="loading"
              key="loading"
              class="w-full"
              label="Deploy"
              variant="primary"
              size="large"
              disabled
            />
            <Button
              v-else
              key="ready"
              class="w-full"
              variant="primary"
              size="large"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              @click="deploy"
            >
              Deploy
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </template>
        </Card>

        <Button
          label="Browse templates"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('browse', event)"
        />
      </div>
    </slot>
  </CreateDeployTemplate>
  <DiscardDialog
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
