<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcuts } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref, watch } from 'vue'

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
  import { useSeededValues } from './create-deploy-template.use-seeded-values'
  import CreateDeployTemplate, {
    type DeployTemplateLabels,
    type DeployTemplateTemplate
  } from './create-deploy-template.vue'
  import BuildPresetField from './create-deploy-template-build-preset-field.vue'
  import DeployFooter from './create-deploy-template-deploy-footer.vue'
  import DeployHeading from './create-deploy-template-deploy-heading.vue'
  import DeploySettingsLoading from './create-deploy-template-deploy-settings-loading.vue'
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
    /** Where the first crumb leads. */
    crumbHref?: string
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
    /** Where the brand in the header links. Left out, the page's own. */
    homeHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<DeployFormProps>(), {
    crumb: undefined,
    crumbHref: '',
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
    accountSrc: '',
    homeHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Back to Creation Center was pressed and the person agreed to leave an edited form. */
    back: [event: MouseEvent | KeyboardEvent]
    /** The account button was pressed. */
    account: [event: MouseEvent]
    /** Browse templates was pressed. */
    browse: [event: MouseEvent]
    /** Deploy was pressed with every required value filled. */
    deploy: [event: MouseEvent | KeyboardEvent, submission: DeployFormSubmission]
  }>()

  const slots = defineSlots<{
    /** Replaces the form under the preview card once the page took over, such as the build logs after Deploy. */
    default?(): unknown
  }>()

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const settings = computed(() => props.settings ?? (props.loading ? [] : sampleSettings))
  const variables = computed(() => props.variables ?? (props.loading ? [] : sampleVariables))
  const templateName = computed(() => (props.template ?? sampleTemplate).name)

  const { values: draft, seed: draftSeed } = useSeededValues(() => ({
    scope: props.defaultScope,
    repoName: props.defaultRepoName,
    preset: props.detectedPreset
  }))
  const isPublic = ref(true)
  const { values, seed } = useSeededValues<Record<string, string>>(() => ({
    ...Object.fromEntries(settings.value.map((field) => [field.name, field.defaultValue])),
    ...Object.fromEntries(sampleBuildSettings.map((field) => [field.name, field.defaultValue])),
    ...Object.fromEntries(variables.value.map((field) => [field.name, '']))
  }))
  const submitted = ref(props.defaultSubmitted)
  const buildOpen = ref<string | null>(props.defaultBuildOpen ? 'build' : null)
  const variablesOpen = ref<string | null>('variables')

  const guard = useLeaveGuard(() => ({
    ...draft,
    isPublic: isPublic.value,
    values
  }))

  watch([draftSeed, seed], () =>
    guard.commit({
      ...draftSeed.value,
      isPublic: guard.baseline.value.isPublic,
      values: { ...seed.value }
    })
  )

  const onLeave = async (event: MouseEvent | KeyboardEvent) => {
    if (await guard.confirmLeave()) emit('back', event)
  }

  const isMissing = (field: { name: string; required: boolean }) =>
    field.required && !(values[field.name] || '').trim()

  const errorOf = (field: { name: string; required: boolean; label?: string; variable?: string }) =>
    submitted.value && isMissing(field)
      ? copy.value.fieldRequired(field.label ?? field.variable ?? '')
      : ''

  const panelEl = ref<HTMLElement | null>(null)

  const repoNameError = computed(() =>
    submitted.value && !draft.repoName.trim() ? copy.value.repoNameRequired : ''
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
      !draft.repoName.trim()
    ) {
      focusFirstInvalid(panelEl.value)
      return
    }
    guard.commit()
    emit('deploy', event, {
      scope: draft.scope,
      repoName: draft.repoName.trim(),
      isPublic: isPublic.value,
      preset: draft.preset,
      values: { ...values }
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deploy,
    group: () => copy.value.shortcutGroup,
    element: panelEl,
    when: () => !props.loading && !slots.default,
    handler: deploy
  })

  useEntryFocus(() =>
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
    :crumb-href="crumbHref"
    :template="template"
    :account="account"
    :account-src="accountSrc"
    :home-href="homeHref"
    :labels="labels"
    @back="onLeave"
    @account="(event: MouseEvent) => emit('account', event)"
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
              <DeployHeading :labels="labels" />

              <div class="grid grid-cols-1 items-start gap-(--spacing-lg) sm:grid-cols-2">
                <Field>
                  <Field.Label>{{ copy.scopeLabel }}</Field.Label>
                  <Select
                    :options="sampleScopes"
                    v-model="draft.scope"
                    size="large"
                    :placeholder="copy.scopePlaceholder"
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
                    isPublic ? copy.publicRepoName : copy.privateRepoName
                  }}</Field.Label>
                  <InputGroupRoot
                    size="large"
                    :invalid="Boolean(repoNameError)"
                  >
                    <InputGroupInput
                      id="repoName"
                      v-model="draft.repoName"
                      :placeholder="copy.repoNamePlaceholder"
                    />
                    <InputGroupAddon>
                      <Tooltip :content="isPublic ? copy.publicOn : copy.publicOff">
                        <Switch
                          v-model="isPublic"
                          variant="privacy"
                          :aria-label="copy.publicLabel"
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
                <DeploySettingsLoading
                  v-if="loading"
                  :labels="labels"
                />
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
                                  v-model="draft.preset"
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
            <DeployFooter
              :loading="loading"
              :labels="labels"
              @deploy="deploy"
            />
          </template>
        </Card>

        <Button
          :label="copy.browseTemplates"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('browse', event)"
        />
      </div>
    </slot>
  </CreateDeployTemplate>
  <DiscardDialog
    data-block="create/create-deploy-template"
    :guard="guard"
    data-testid="unsaved-changes-dialog"
  />
</template>
