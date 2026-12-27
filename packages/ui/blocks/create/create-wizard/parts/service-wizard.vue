<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import Wizard from '@aziontech/ui/wizard'
  import { computed, nextTick, reactive, type Ref, ref, toRaw, watch } from 'vue'

  import {
    filterOptions,
    labelFor,
    pageHolding,
    PICKER_PAGE_SIZE as PAGE_SIZE,
    type ServiceWizardOption,
    type ServiceWizardPickerInitial,
    type ServiceWizardPickerList,
    type ServiceWizardScratch,
    type ServiceWizardValues,
    slug
  } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'
  import DeploymentPicker from './deployment-picker.vue'
  import ProjectPickerCard from './project-picker-card.vue'
  import ProjectSettings from './project-settings.vue'
  import ServiceAdvanced from './service-advanced.vue'
  import ServiceDomainCard from './service-domain-card.vue'
  import ServiceEnvironment from './service-environment.vue'
  import WizardFrame from './wizard-frame.vue'

  export interface ServiceWizardProps {
    /** The projects the Project step offers; a new array re-renders the picker. Empty, the step says there is none yet. */
    projects?: ServiceWizardOption[]
    /** The deployments Use existing offers; a new array re-renders the picker. Empty, the list says there is none yet. */
    deployments?: ServiceWizardOption[]
    /** The error pages Advanced can bind. Empty, the select is disabled. */
    errorPages?: ServiceWizardOption[]
    /** The storage locations a Storage origin can read from. */
    storageLocations?: ServiceWizardOption[]
    /** The end of every free platform domain, with its leading dot. */
    platformDomainSuffix?: string
    /** The next page of a list is loading: its Load more spins and placeholder rows show. */
    loadingMore?: ServiceWizardPickerList | ''
    /** The create request is in flight: the wizard locks and Create and deploy spins. */
    loading?: boolean
    /** Why the create request failed, shown in an error toast with Try again. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
    /** Where the list breadcrumb links. */
    listHref?: string
    /** Where the brand in the header links. */
    homeHref?: string
    /** The account shown at the end of the header. Left out, a neutral avatar shows. */
    accountName?: string
    /** Replaces the built-in message of the leave dialog. */
    leaveDescription?: string
  }

  const props = withDefaults(defineProps<ServiceWizardProps>(), {
    projects: () => [],
    deployments: () => [],
    errorPages: () => [],
    storageLocations: () => [],
    platformDomainSuffix: '.azion.app',
    loadingMore: '',
    loading: false,
    error: '',
    listHref: '/services',
    homeHref: '/home',
    accountName: '',
    leaveDescription: '',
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

  const usePicker = (list: ServiceWizardPickerList, initial: ServiceWizardPickerInitial = {}) => {
    const options = computed<ServiceWizardOption[]>(() => props[list])
    const query = ref('')
    const chosen = ref(initial.chosen ?? '')
    const message = ref(initial.message ?? '')
    const shown = ref(pageHolding(options.value, chosen.value))
    const loading = computed(() => (initial.loading ?? false) || props.loadingMore === list)

    watch(options, (next) => {
      if (chosen.value && !next.some((option) => option.value === chosen.value)) chosen.value = ''
      shown.value = Math.max(shown.value, pageHolding(next, chosen.value))
    })

    const paged = computed(() => options.value.length > PAGE_SIZE)
    const matches = computed(() => filterOptions(options.value, query.value))
    const visible = computed(() => matches.value.slice(0, shown.value))
    const remaining = computed(() => Math.max(0, matches.value.length - visible.value.length))
    const nextBatch = computed(() => Math.min(PAGE_SIZE, remaining.value))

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
      loadMore
    })
  }

  const stepIndex = ref(0)

  const projectMode = ref('existing')
  const projectName = ref('')
  const projectPicker = usePicker('projects', { chosen: '' })
  const deploymentPicker = usePicker('deployments')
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

  const names = computed(() => {
    const input = slug(form.domainType === 'own' ? form.name : form.domainPrefix)
    return {
      service: input,
      deployment: input ? input + '-deployment' : '',
      domain:
        form.domainType === 'own'
          ? form.domainHost.trim().toLowerCase() ||
            (input ? input + props.platformDomainSuffix : '')
          : input
            ? input + props.platformDomainSuffix
            : ''
    }
  })

  const boundName = computed(() =>
    projectMode.value === 'new' ? projectName.value.trim() : projectPicker.chosen
  )

  const boundTitle = computed(() =>
    projectMode.value === 'new'
      ? boundName.value
      : labelFor(props.projects)(projectPicker.chosen) || boundName.value
  )

  const projectSummary = computed(() => {
    if (!boundName.value) return copy.value.projectSummaryEmpty
    if (projectMode.value !== 'new') return copy.value.projectSummaryExisting
    return copy.value.projectSummaryNew
  })

  const originFields = computed(() => copy.value.originFields[scratch.origin.type])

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
    }
    if (!names.value.service) {
      const own = form.domainType === 'own'
      const missing = own ? copy.value.serviceNameMissing : copy.value.domainPrefixMissing
      const typed = own ? form.name : form.domainPrefix
      errors[own ? 'name' : 'domainPrefix'] = typed.trim() ? copy.value.nameUnusable : missing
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

  const guard = useLeaveGuard(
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
    :account-name="accountName"
    :leave-description="leaveDescription"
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
          :storage-locations="storageLocations"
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
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                  >
                    <i
                      class="az az-box text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ boundTitle || copy.noProject }}</Item.Title>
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
          :platform-domain-suffix="platformDomainSuffix"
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
          :error-pages="errorPages"
          :platform-domain-suffix="platformDomainSuffix"
          :labels="labels"
        />
      </div>
    </Wizard.Step>
  </WizardFrame>
</template>
