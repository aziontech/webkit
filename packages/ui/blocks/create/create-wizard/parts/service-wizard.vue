<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import { toast } from '@aziontech/ui/toast'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import Wizard from '@aziontech/ui/wizard'
  import { computed, nextTick, reactive, type Ref, ref, toRaw, watch } from 'vue'

  import {
    filterOptions,
    pickerSummary,
    type ServiceWizardOption,
    type ServiceWizardPickerInitial,
    type ServiceWizardPickerList,
    type ServiceWizardScratch,
    type ServiceWizardValues
  } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'
  import {
    deployments as sampleDeployments,
    originFieldsByType,
    platformDomainSuffix,
    projects as sampleProjects
  } from '../sample'
  import DeploymentPicker from './deployment-picker.vue'
  import ProjectPickerCard from './project-picker-card.vue'
  import ProjectSettings from './project-settings.vue'
  import ServiceAdvanced from './service-advanced.vue'
  import ServiceDomainCard from './service-domain-card.vue'
  import ServiceEnvironment from './service-environment.vue'
  import WizardFrame from './wizard-frame.vue'

  export interface ServiceWizardProps {
    /** The projects the service can serve. Left out, the sample renders. */
    projects?: ServiceWizardOption[]
    /** The deployments the first release can be cut against. Left out, the sample renders. */
    deployments?: ServiceWizardOption[]
    /** The next page of a list is loading: its Load more spins and placeholder rows show. */
    loadingMore?: ServiceWizardPickerList | ''
    /** The create request is in flight: the wizard locks and Create and deploy spins. */
    loading?: boolean
    /** Why the create request failed, shown in an error toast with Retry. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
    /** Where the list breadcrumb links. */
    listHref?: string
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<ServiceWizardProps>(), {
    projects: undefined,
    deployments: undefined,
    loadingMore: '',
    loading: false,
    error: '',
    listHref: '/services',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: MouseEvent, values: ServiceWizardValues]
    'load-more': [event: MouseEvent, list: ServiceWizardPickerList]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.services, href: props.listHref },
    { label: copy.value.serviceTitle }
  ])
  const PAGE_SIZE = 5

  const afterLoad = async (loading: Readonly<Ref<boolean>>) => {
    await nextTick()
    if (!loading.value) return
    await new Promise<void>((resolve) => {
      const stop = watch(loading, (now) => {
        if (now) return
        stop()
        resolve()
      })
    })
  }

  const usePicker = (
    list: ServiceWizardPickerList,
    noun: 'projectNoun' | 'deploymentNoun',
    initial: ServiceWizardPickerInitial = {}
  ) => {
    const options = computed<ServiceWizardOption[]>(
      () => props[list] ?? (list === 'projects' ? sampleProjects : sampleDeployments)
    )
    const query = ref('')
    const chosen = ref(initial.chosen ?? '')
    const message = ref(initial.message ?? '')
    const shown = ref(PAGE_SIZE)
    const loading = computed(() => (initial.loading ?? false) || props.loadingMore === list)

    const chosenIndex = options.value.findIndex((option) => option.value === chosen.value)
    if (chosenIndex >= PAGE_SIZE) shown.value = Math.ceil((chosenIndex + 1) / PAGE_SIZE) * PAGE_SIZE

    const paged = computed(() => options.value.length > PAGE_SIZE)
    const matches = computed(() => filterOptions(options.value, query.value))
    const visible = computed(() => matches.value.slice(0, shown.value))
    const remaining = computed(() => Math.max(0, matches.value.length - visible.value.length))
    const nextBatch = computed(() => Math.min(PAGE_SIZE, remaining.value))

    const summary = computed(() =>
      pickerSummary(
        {
          noun: copy.value[noun],
          total: options.value.length,
          query: query.value,
          loading: loading.value,
          matches: matches.value.length,
          visible: visible.value.length,
          remaining: remaining.value,
          nextBatch: nextBatch.value
        },
        copy.value
      )
    )

    const loadMore = async (event: MouseEvent) => {
      if (loading.value || !remaining.value) return
      emit('load-more', event, list)
      await afterLoad(loading)
      shown.value += PAGE_SIZE
    }

    return reactive({
      query,
      chosen,
      message,
      loading,
      paged,
      matches,
      visible,
      remaining,
      nextBatch,
      summary,
      loadMore
    })
  }

  const stepIndex = ref(0)

  const projectMode = ref('existing')
  const projectName = ref('')
  const projectPicker = usePicker('projects', 'projectNoun', { chosen: '' })
  const deploymentPicker = usePicker('deployments', 'deploymentNoun')
  const scratch = reactive<ServiceWizardScratch>({
    cache: {
      images: {
        enabled: false,
        values: { extensions: 'jpg, jpeg, png, gif, webp, avif, svg, ico, bmp, tiff' }
      },
      'files-optimization': { enabled: false, values: {} }
    },
    origin: { enabled: false, type: 'http', values: {} }
  })

  const form = reactive({
    domainType: 'platform',
    domainPrefix: '',
    domainHost: '',
    name: '',
    environment: 'Production',
    certificate: 'shared_san',
    deploymentMode: 'auto',
    minimumTlsVersion: 'tls_1_2',
    errorPage: '',
    allowPlatformDomain: true,
    active: true
  })
  const errors = reactive<Record<string, string>>({})
  const advancedOpen = ref(false)

  const slug = (value: string) =>
    String(value ?? '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const names = computed(() => {
    const input = slug(form.domainType === 'own' ? form.name : form.domainPrefix)
    return {
      service: input,
      deployment: input ? input + '-deployment' : '',
      domain:
        form.domainType === 'own'
          ? form.domainHost.trim().toLowerCase() || (input ? input + platformDomainSuffix : '')
          : input
            ? input + platformDomainSuffix
            : ''
    }
  })

  const boundName = computed(() =>
    projectMode.value === 'new' ? projectName.value.trim() : projectPicker.chosen
  )

  const projectSummary = computed(() => {
    if (!boundName.value) return copy.value.projectSummaryEmpty
    if (projectMode.value !== 'new') return copy.value.projectSummaryExisting
    return copy.value.projectSummaryNew
  })

  const originFields = computed(() => originFieldsByType[scratch.origin.type])

  const checkScratch = () => {
    if (scratch.cache.images.enabled && !scratch.cache.images.values.extensions?.trim()) {
      errors['cache.images.extensions'] = copy.value.required
    }
    if (!scratch.origin.enabled) return
    for (const field of originFields.value) {
      if (field.required && !String(scratch.origin.values[field.name] ?? '').trim()) {
        errors['origin.' + field.name] = copy.value.required
      }
    }
  }

  const validateProject = () => {
    if (!boundName.value) {
      projectPicker.message =
        projectMode.value === 'new' ? copy.value.projectNameMissing : copy.value.projectMissing
    }
    if (projectMode.value === 'new') checkScratch()
    return !projectPicker.message && Object.keys(errors).length === 0
  }

  const validateDomain = () => {
    if (form.domainType === 'own') {
      if (!form.domainHost.trim()) errors.domainHost = copy.value.domainHostMissing
      if (!form.name.trim()) errors.name = copy.value.serviceNameMissing
    } else if (!form.domainPrefix.trim()) {
      errors.domainPrefix = copy.value.domainPrefixMissing
    }
    if (form.deploymentMode === 'existing' && !deploymentPicker.chosen) {
      deploymentPicker.message = copy.value.deploymentMissing
    }
    return Object.keys(errors).length === 0 && !deploymentPicker.message
  }

  const validate = () => {
    Object.keys(errors).forEach((key) => delete errors[key])
    projectPicker.message = ''
    deploymentPicker.message = ''
    return stepIndex.value === 0 ? validateProject() : validateDomain()
  }

  const onNext = (event: MouseEvent) => {
    if (!validate()) event.preventDefault()
  }

  const values = (): ServiceWizardValues => ({
    ...form,
    projectMode: projectMode.value,
    project: boundName.value,
    scratch: projectMode.value === 'new' ? structuredClone(toRaw(scratch)) : null,
    deployment: form.deploymentMode === 'existing' ? deploymentPicker.chosen : '',
    names: names.value
  })

  const submit = (event: MouseEvent) => {
    if (props.loading || !validate()) return
    emit('submit', event, values())
  }

  watch(
    () => props.error,
    (message) => {
      if (!message) return
      toast.error(copy.value.serviceCreateError(names.value.service), {
        description: message,
        action: { label: copy.value.retry, onClick: (event: MouseEvent) => submit(event) }
      })
    },
    { immediate: true }
  )

  const guard = useUnsavedChanges(
    () => ({
      projectMode: projectMode.value,
      projectName: projectName.value,
      project: projectPicker.chosen,
      deployment: deploymentPicker.chosen,
      scratch,
      form
    }),
    { enabled: () => !props.loading }
  )
</script>

<template>
  <WizardFrame
    data-block="create/create-wizard"
    v-model="stepIndex"
    :home-href="homeHref"
    :back-label="copy.serviceBackLabel"
    :breadcrumb="breadcrumb"
    :title="copy.serviceTitle"
    :description="copy.serviceDescription"
    :submit-label="copy.createAndDeploy"
    :shortcut-label="stepIndex === 1 ? copy.createAndDeploy : copy.nextStep"
    :labels="labels"
    :loading="loading"
    :guard="guard"
    @next="onNext"
    @submit="submit"
    @cancel="(event: MouseEvent | KeyboardEvent) => emit('cancel', event)"
  >
    <Wizard.Step
      :title="copy.projectTitle"
      :description="copy.projectDescription"
    >
      <div class="flex min-w-0 flex-col gap-(--layout-section-gap)">
        <ProjectPickerCard
          v-model:project-mode="projectMode"
          v-model:project-name="projectName"
          v-model:picker="projectPicker"
          :labels="labels"
        />

        <ProjectSettings
          v-model:scratch="scratch"
          :project-mode="projectMode"
          :errors="errors"
          :labels="labels"
        />
      </div>
    </Wizard.Step>
    <Wizard.Step
      :title="copy.domainStepTitle"
      :description="copy.domainStepDescription"
    >
      <div class="mb-(--layout-section-gap)">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <Item size="small">
                <Item.Media>
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
                  >
                    <i
                      class="az az-box text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ boundName || copy.noProject }}</Item.Title>
                  <Item.Description>{{ projectSummary }}</Item.Description>
                </Item.Content>
                <Item.Actions>
                  <Button
                    type="button"
                    :label="copy.change"
                    variant="ghost"
                    size="small"
                    @click="stepIndex = 0"
                  />
                </Item.Actions>
              </Item>
            </Item.List>
          </template>
        </Card>
      </div>

      <div class="flex min-w-0 flex-col">
        <ServiceDomainCard
          v-model:form="form"
          :errors="errors"
          :names="names"
          :labels="labels"
        />

        <ServiceEnvironment
          v-model:form="form"
          :labels="labels"
        />

        <DeploymentPicker
          v-model:form="form"
          v-model:picker="deploymentPicker"
          :names="names"
          :labels="labels"
        />

        <ServiceAdvanced
          v-model:form="form"
          v-model:advanced-open="advancedOpen"
          :names="names"
          :labels="labels"
        />
      </div>
    </Wizard.Step>
  </WizardFrame>
</template>
