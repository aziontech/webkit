<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, onMounted, ref, useId, watch } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'
  import {
    sampleDefaultValues,
    sampleEnvironments,
    sampleImpacted,
    sampleNewProject,
    sampleProjectGroups,
    sampleResources
  } from './create-deploy-drawer.sample'
  import type {
    DeployDrawerBuild,
    DeployDrawerDependency,
    DeployDrawerDomainGroup,
    DeployDrawerEnvironment,
    DeployDrawerImpact,
    DeployDrawerProject,
    DeployDrawerProjectGroup,
    DeployDrawerProjectMode,
    DeployDrawerResource,
    DeployDrawerTarget,
    DeployDrawerValues,
    DeployDrawerVersion
  } from './create-deploy-drawer.types'
  import BuildItem from './create-deploy-drawer-build-item.vue'
  import DeployDrawerFrame from './create-deploy-drawer-deploy-drawer-frame.vue'
  import DeployLeaveDialog from './create-deploy-drawer-deploy-leave-dialog.vue'
  import DeployLoading from './create-deploy-drawer-deploy-loading.vue'
  import DeployResourcesCard from './create-deploy-drawer-deploy-resources-card.vue'
  import EnvironmentChoices from './create-deploy-drawer-environment-choices.vue'
  import ImpactedProjects from './create-deploy-drawer-impacted-projects.vue'
  import ProjectCard from './create-deploy-drawer-project-card.vue'

  export type {
    DeployDrawerBuild,
    DeployDrawerDependency,
    DeployDrawerDomainGroup,
    DeployDrawerEnvironment,
    DeployDrawerExistingProject,
    DeployDrawerImpact,
    DeployDrawerImpactedProject,
    DeployDrawerProject,
    DeployDrawerProjectGroup,
    DeployDrawerProjectMode,
    DeployDrawerResource,
    DeployDrawerTarget,
    DeployDrawerValues,
    DeployDrawerVersion
  } from './create-deploy-drawer.types'

  /** Copy that replaces the English defaults, key by key. */
  export type DeployDrawerLabels = Partial<DeployDrawerCopy>

  export interface DeployDrawerProps {
    /** The resources and their dependencies. Left out, the sample renders. */
    resources?: DeployDrawerResource[]
    /** The projects to pick from, in groups. Empty hides the Project section; left out, the sample renders. */
    projectGroups?: DeployDrawerProjectGroup[]
    /** The project Create new makes. Left out with projectGroups passed, Project offers no Create new. */
    newProject?: DeployDrawerProject
    /** The targets to go live in: environments, or the deployments that use this resource. Left out, the sample renders. */
    environments?: DeployDrawerEnvironment[]
    /** The projects reached through shared Deployment Settings. Empty hides Projects impacted; left out, the sample renders. */
    impacted?: DeployDrawerImpact[]
    /** What a target is called: the label of its section and its radio group, e.g. Deployment. Empty reads Environment. */
    targetLabel?: string
    /** The hint under the target section; empty uses the environment hint. */
    targetHint?: string
    /** Renders the Deploy trigger button; false leaves opening to the app through `v-model:open`. */
    trigger?: boolean
    /** The values the form opens with; every open resets to them. */
    defaultValues?: Partial<DeployDrawerValues>
    /** A build in progress: it replaces the resources and the rest waits, inert. */
    build?: DeployDrawerBuild
    /** The deploy targets are loading; skeletons stand in for the sections. */
    loading?: boolean
    /** Why the deploy targets could not load; a danger alert with Try again replaces the sections. */
    error?: string
    /** Opens every Dependencies disclosure when the drawer opens. */
    dependenciesOpen?: boolean
    /** Keys of the resources whose dependencies are reloading; skeleton rows stand in and Deploy waits. */
    dependenciesLoadingKeys?: string[]
    /** The projects impacted are reloading; skeleton rows stand in and Deploy waits. */
    impactedLoading?: boolean
    /** Why Deploy cannot run, said in the footer; empty leaves Deploy to the other states. */
    blocker?: string
    /** The Deployment Settings the chosen environment goes live through; two or more make Deploy hand them off in `handoff`. */
    targets?: DeployDrawerTarget[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployDrawerLabels
  }

  const props = withDefaults(defineProps<DeployDrawerProps>(), {
    resources: undefined,
    projectGroups: undefined,
    newProject: undefined,
    environments: undefined,
    impacted: undefined,
    targetLabel: '',
    targetHint: '',
    trigger: true,
    defaultValues: undefined,
    build: undefined,
    loading: false,
    error: '',
    dependenciesOpen: false,
    dependenciesLoadingKeys: () => [],
    impactedLoading: false,
    blocker: '',
    targets: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: DeployDrawerValues]
    retry: [event: MouseEvent]
    handoff: [event: Event, targets: DeployDrawerTarget[]]
    'load-versions': [event: MouseEvent, resourceKey: string]
    'load-domains': [event: MouseEvent, projectId: string, group: DeployDrawerDomainGroup]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  /** The picked version id per resource key; every open resets it to defaultValues. */
  const picks = defineModel<Record<string, string>>('versions', { default: () => ({}) })

  /** The environment it goes live in; every open resets it to defaultValues. */
  const environment = defineModel<string>('environment', { default: '' })

  defineSlots<{
    /** Alerts under the environment choices, for what the chosen environment changes. */
    'environment-alerts'(props: { environment: string; project: DeployDrawerProject }): unknown
  }>()

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const pending = computed(() => props.loading || props.error !== '')
  const resources = computed<DeployDrawerResource[]>(
    () => props.resources ?? (pending.value ? [] : sampleResources)
  )
  const projectGroups = computed<DeployDrawerProjectGroup[]>(() =>
    (props.projectGroups ?? (pending.value ? [] : sampleProjectGroups)).filter(
      (group) => group.projects.length
    )
  )
  const newProject = computed<DeployDrawerProject>(
    () =>
      props.newProject ?? (pending.value || props.projectGroups ? { name: '' } : sampleNewProject)
  )
  const environmentChoices = computed<DeployDrawerEnvironment[]>(
    () => props.environments ?? (pending.value ? [] : sampleEnvironments)
  )
  const impacted = computed<DeployDrawerImpact[]>(
    () => props.impacted ?? (pending.value ? [] : sampleImpacted)
  )
  const hasProjects = computed(() => projectGroups.value.length > 0)
  const targetLabel = computed(() => props.targetLabel || copy.value.environment)
  const targetHint = computed(() => props.targetHint || copy.value.environmentHint)
  const initial = computed<DeployDrawerValues>(() => ({
    versions: {},
    projectMode: 'existing',
    projectId: '',
    environment: environmentChoices.value[0]?.name ?? '',
    ...(props.defaultValues ?? (pending.value || props.resources ? {} : sampleDefaultValues))
  }))

  type Dependency = DeployDrawerDependency
  type ProjectView = DeployDrawerProject

  picks.value = { ...initial.value.versions }
  environment.value = initial.value.environment
  const projectMode = ref<DeployDrawerProjectMode>(initial.value.projectMode)
  const projectId = ref(initial.value.projectId)

  const project = computed<ProjectView>(() =>
    projectMode.value === 'new' && newProject.value.name
      ? newProject.value
      : (projectGroups.value
          .flatMap((group) => group.projects)
          .find((entry) => entry.id === projectId.value) ??
        projectGroups.value[0]?.projects[0] ?? { name: '' })
  )

  const versionOf = (row: Dependency): DeployDrawerVersion | undefined =>
    row.versions.find((entry) => entry.id === picks.value[row.key]) ?? row.versions[0]

  const liveVersionId = (row: Dependency) =>
    (row.versions.find((entry) => entry.active) ?? row.versions[0])?.id ?? ''

  const changeCount = computed(
    () =>
      resources.value
        .flatMap((row) => [row, ...row.dependencies])
        .filter((row) => row.versions.length && versionOf(row)?.id !== liveVersionId(row)).length
  )

  const changeSummary = computed(() =>
    copy.value.changeSummary(changeCount.value, environment.value)
  )

  const blockerId = useId()

  const apply = (values: DeployDrawerValues) => {
    picks.value = { ...values.versions }
    projectMode.value = values.projectMode
    projectId.value = values.projectId
    environment.value = values.environment
  }

  const leaveGuard = useLeaveGuard<DeployDrawerValues>(
    () => ({
      versions: { ...picks.value },
      projectMode: projectMode.value,
      projectId: projectId.value,
      environment: environment.value
    }),
    { enabled: open, onDiscard: apply }
  )
  leaveGuard.commit(initial.value)

  const reset = () => {
    apply(initial.value)
    leaveGuard.commit(initial.value)
  }

  watch(open, (isOpen) => {
    if (isOpen) reset()
  })

  watch([pending, () => JSON.stringify(initial.value)], () => {
    if (open.value && !pending.value && !leaveGuard.isDirty.value) reset()
  })

  const blockedReason = computed(() => {
    if (props.blocker) return props.blocker
    if (pending.value || props.build || environment.value) return ''
    return environmentChoices.value.length ? copy.value.pickTarget : copy.value.noTarget
  })

  const { announce, prepare } = useAnnouncer()
  onMounted(prepare)
  watch(
    () => open.value && !pending.value && props.impactedLoading,
    (now) => {
      if (now) announce(copy.value.loadingImpacted)
    }
  )

  const blocked = computed(
    () =>
      pending.value ||
      !!props.build ||
      !!props.blocker ||
      !environment.value ||
      props.impactedLoading ||
      props.dependenciesLoadingKeys.length > 0
  )

  const title = computed(() => (props.build ? copy.value.buildTitle : copy.value.deploy))

  const submit = (event: Event) => {
    if (blocked.value) return
    emit('submit', event, {
      versions: Object.fromEntries(
        resources.value
          .flatMap((row) => [row, ...row.dependencies])
          .filter((row) => row.versions.length)
          .map((row) => [row.key, versionOf(row)?.id ?? ''])
      ),
      projectMode: hasProjects.value ? projectMode.value : 'existing',
      projectId: hasProjects.value ? (project.value.id ?? '') : '',
      environment: environment.value
    })
    if (props.targets.length > 1) emit('handoff', event, props.targets)
    open.value = false
  }
</script>

<template>
  <DeployDrawerFrame
    data-block="create/create-deploy-drawer"
    v-model:open="open"
    :title="title"
    :blocked="blocked"
    :reason-id="blockedReason ? blockerId : ''"
    :confirm-close="leaveGuard.confirmLeave"
    :trigger="trigger"
    :labels="labels"
    @submit="submit"
  >
    <Transition
      mode="out-in"
      enter-active-class="animate-content-enter motion-reduce:animate-none"
    >
      <DeployLoading
        v-if="loading"
        :target-label="targetLabel"
        :target-hint="targetHint"
        :labels="labels"
      />

      <SettingsGroup
        v-else-if="error"
        :label="copy.deployTargets"
      >
        <div class="flex min-w-0 flex-col items-start gap-(--spacing-sm)">
          <Alert
            severity="danger"
            :label="error"
          />
          <Button
            :label="copy.retry"
            variant="outline"
            size="small"
            icon="az az-refresh"
            @click="(event: MouseEvent) => emit('retry', event)"
          />
        </div>
      </SettingsGroup>

      <fieldset
        v-else
        class="m-0 flex min-w-0 flex-col border-0 p-0"
      >
        <legend class="sr-only">{{ title }}</legend>
        <SettingsGroup
          :label="copy.resources"
          :hint="copy.resourcesHint"
        >
          <BuildItem
            v-if="build"
            :build="build"
            :labels="labels"
          />
          <DeployResourcesCard
            v-else
            v-model:picks="picks"
            :resources="resources"
            :dependencies-open="dependenciesOpen"
            :dependencies-loading-keys="dependenciesLoadingKeys"
            :labels="labels"
            @load-versions="(event: MouseEvent, key: string) => emit('load-versions', event, key)"
          />
        </SettingsGroup>

        <div
          :inert="!!build || undefined"
          :data-pending="build ? 'true' : undefined"
          class="mt-(--layout-section-gap) flex min-w-0 flex-col data-[pending]:opacity-50"
        >
          <SettingsGroup
            v-if="hasProjects"
            key="project"
            :label="copy.project"
            :hint="copy.projectHint"
          >
            <ProjectCard
              v-model:project-mode="projectMode"
              v-model:project-id="projectId"
              :project="project"
              :project-groups="projectGroups"
              :creatable="!!newProject.name"
              :labels="labels"
              @load-domains="
                (event: MouseEvent, projectId: string, group: DeployDrawerDomainGroup) =>
                  emit('load-domains', event, projectId, group)
              "
            />
          </SettingsGroup>

          <SettingsGroup
            key="target"
            :label="targetLabel"
            :hint="targetHint"
          >
            <EnvironmentChoices
              v-model="environment"
              :label="targetLabel"
              :environments="environmentChoices"
              name="service-deploy-environment"
              :labels="labels"
            />

            <slot
              name="environment-alerts"
              :environment="environment"
              :project="project"
            />
          </SettingsGroup>

          <SettingsGroup
            v-if="impacted.length"
            key="impacted"
            :label="copy.projectsImpacted"
            :hint="copy.projectsImpactedHint"
          >
            <ImpactedProjects
              :impacted="impacted"
              :loading="impactedLoading"
              :labels="labels"
              @load-domains="
                (event: MouseEvent, projectId: string, group: DeployDrawerDomainGroup) =>
                  emit('load-domains', event, projectId, group)
              "
            />
          </SettingsGroup>
        </div>
      </fieldset>
    </Transition>
    <template #footer-start>
      <p
        v-if="blockedReason"
        :id="blockerId"
        class="flex min-w-0 items-start gap-(--spacing-xs) text-body-sm text-(--text-default)"
      >
        <i
          class="az az-triangle-alert mt-0.5 shrink-0 text-body-xs text-(--warning-mark)"
          aria-hidden="true"
        />
        <span>{{ blockedReason }}</span>
      </p>
      <p
        v-else-if="changeCount && !build"
        class="flex min-w-0 items-center gap-(--spacing-2xs) text-body-xs text-(--text-muted)"
      >
        <i
          class="az az-circle-info shrink-0"
          aria-hidden="true"
        />
        <span class="truncate">{{ changeSummary }}</span>
      </p>
      <span v-else />
    </template>
  </DeployDrawerFrame>
  <DeployLeaveDialog
    data-block="create/create-deploy-drawer"
    :guard="leaveGuard"
  />
</template>
