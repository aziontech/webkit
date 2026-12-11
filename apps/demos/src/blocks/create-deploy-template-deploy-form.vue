<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, onMounted, reactive, ref } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'
  import {
    type DeployFormSetting,
    type DeployFormVariable,
    sampleBuildSettings,
    sampleScopes,
    sampleSettings,
    sampleTemplate,
    sampleVariables
  } from './create-deploy-template.sample'
  import CreateDeployTemplate, {
    type DeployTemplateLabels,
    type DeployTemplateTemplate
  } from './create-deploy-template.vue'
  import BuildPresetField from './create-deploy-template-build-preset-field.vue'
  import DeployHeading from './create-deploy-template-deploy-heading.vue'
  import DeployVariableField from './create-deploy-template-deploy-variable-field.vue'
  import DiscardDialog from './create-deploy-template-discard-dialog.vue'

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
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  /** What Deploy submits once every required value is filled. */
  export interface DeployFormValues {
    /** The scope the repository is created in. */
    scope: string
    /** The new repository's name. */
    repoName: string
    /** Whether the new repository is public. */
    public: boolean
    /** The build preset picked, empty when the select is hidden. */
    preset: string
    /** The template settings, build settings and variables, by name. */
    values: Record<string, string>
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
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed and the person agreed to leave an edited form. */
    back: [event: MouseEvent | KeyboardEvent]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
    /** Deploy was pressed with every required value filled. */
    deploy: [event: MouseEvent | KeyboardEvent, values: DeployFormValues]
  }>()

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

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
  }) =>
    submitted.value && isMissing(field)
      ? copy.value.fieldRequired(field.label ?? field.variable ?? '')
      : ''

  const panelEl = ref<HTMLElement | null>(null)

  const repoNameError = computed(() =>
    submitted.value && !repoName.value.trim() ? copy.value.repoNameRequired : ''
  )

  const deploy = (event: MouseEvent | KeyboardEvent) => {
    submitted.value = true
    const buildMissing = sampleBuildSettings.some(isMissing)
    const variablesMissing = variables.value.some(isMissing)
    if (buildMissing) buildOpen.value = 'build'
    if (variablesMissing) variablesOpen.value = 'variables'
    if (
      buildMissing ||
      variablesMissing ||
      settings.value.some(isMissing) ||
      !repoName.value.trim()
    ) {
      focusFirstInvalid(panelEl.value)
      return
    }
    guard.commit()
    emit('deploy', event, {
      scope: scope.value,
      repoName: repoName.value.trim(),
      public: isPublic.value,
      preset: preset.value,
      values: { ...values }
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deploy,
    group: () => copy.value.shortcutGroup,
    element: panelEl,
    when: () => !props.loading,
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
    data-block="create/create-deploy-template"
    :crumb="crumb"
    :template="template"
    :labels="labels"
    @back="onLeave"
  >
    <div
      ref="panelEl"
      data-phase="form"
      class="flex w-full flex-col items-center gap-(--spacing-xl)"
    >
      <Card class="w-full">
        <template #default>
          <div class="flex flex-col gap-(--spacing-lg)">
            <DeployHeading :labels="labels" />

            <div class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2">
              <Field>
                <Field.Label>{{ copy.scopeLabel }}</Field.Label>
                <Select
                  :options="sampleScopes"
                  v-model="scope"
                  size="large"
                  :placeholder="copy.scopePlaceholder"
                >
                  <Select.Trigger />
                  <Select.Content />
                </Select>
              </Field>

              <Field
                required
                :invalid="Boolean(repoNameError)"
              >
                <Field.Label for="repoName">{{ copy.repoNameLabel }}</Field.Label>
                <Input
                  id="repoName"
                  v-model="repoName"
                  size="large"
                  :placeholder="copy.repoNamePlaceholder"
                />
                <Field.Error v-if="repoNameError">{{ repoNameError }}</Field.Error>
              </Field>

              <Field
                orientation="horizontal"
                class="sm:col-span-2"
              >
                <Switch
                  v-model="isPublic"
                  variant="privacy"
                />
                <Field.Content>
                  <Field.Label>{{ copy.publicLabel }}</Field.Label>
                  <Field.Description>
                    {{ isPublic ? copy.publicOn : copy.publicOff }}
                  </Field.Description>
                </Field.Content>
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
                  {{ copy.settingsLoading }}
                </span>
              </div>
              <div
                v-else
                class="flex flex-col gap-(--spacing-lg)"
              >
                <template v-if="settings.length">
                  <h3 class="text-heading-2xs text-(--text-default)">
                    {{ copy.templateSettings }}
                  </h3>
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
                            <span class="text-label-sm text-(--text-default)">{{
                              copy.buildSettings
                            }}</span>
                          </Accordion.Trigger>
                          <Accordion.Content>
                            <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                              <BuildPresetField
                                v-if="showPreset"
                                v-model="preset"
                                :detected-preset="detectedPreset"
                                :labels="labels"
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
                            <span class="text-label-sm text-(--text-default)">{{
                              copy.environmentVariables
                            }}</span>
                          </Accordion.Trigger>
                          <Accordion.Content>
                            <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
                              <DeployVariableField
                                v-for="field in variables"
                                :key="field.name"
                                v-model="values[field.name]"
                                :field="field"
                                :error="errorOf(field)"
                                :labels="labels"
                              />
                              <p class="text-body-xs text-(--text-muted)">
                                {{ copy.variablesNote(templateName) }}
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
          <div class="flex w-full justify-end">
            <div class="max-sm:w-full">
              <Button
                v-if="loading"
                key="loading"
                class="w-full"
                :label="copy.deploy"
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
                {{ copy.deploy }}
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </template>
      </Card>

      <Button
        :label="copy.browseTemplates"
        variant="outline"
        size="medium"
        @click="(event: MouseEvent) => emit('browse', event)"
      />
    </div>
  </CreateDeployTemplate>
  <DiscardDialog
    data-block="create/create-deploy-template"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
