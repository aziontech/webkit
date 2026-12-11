<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, ref, useId, watch } from 'vue'

  import type {
    DeployDrawerBuild,
    DeployDrawerDependency,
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

  export interface DeployDrawerProps {
    /** The resources and their dependencies. */
    resources?: DeployDrawerResource[]
    /** The projects to pick from, in groups. Empty or left out, the Project section is hidden. */
    projectGroups?: DeployDrawerProjectGroup[]
    /** The project Create new makes. Left out, Project offers no Create new. */
    newProject?: DeployDrawerProject
    /** The targets to go live in: environments, or the deployments that use this resource. */
    environments?: DeployDrawerEnvironment[]
    /** The projects reached through shared Deployment Settings. Empty or left out, the Projects impacted section is hidden. */
    impacted?: DeployDrawerImpact[]
    /** What a target is called: the label of its section and its radio group, e.g. `Deployment`. */
    targetLabel?: string
    /** The hint under the target section. */
    targetHint?: string
    /** Renders the Deploy trigger button; false leaves opening to the app through `v-model:open`. */
    trigger?: boolean
    /** The values the form opens with; every open resets to them. */
    defaultValues?: Partial<DeployDrawerValues>
    /** A build in progress: it replaces the resources and the rest waits, inert. */
    build?: DeployDrawerBuild
    /** The deploy targets are loading; skeletons stand in for the sections. */
    loading?: boolean
    /** Why the deploy targets could not load; a danger alert with Retry replaces the sections. */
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
  }

  const props = withDefaults(defineProps<DeployDrawerProps>(), {
    resources: () => [],
    projectGroups: () => [],
    newProject: undefined,
    environments: () => [],
    impacted: () => [],
    targetLabel: 'Environment',
    targetHint:
      'Where the deployment goes live, from the environments this project serves. Each one goes live with the Deployment Settings set on the project.',
    trigger: true,
    defaultValues: () => ({}),
    build: undefined,
    loading: false,
    error: '',
    dependenciesOpen: false,
    dependenciesLoadingKeys: () => [],
    impactedLoading: false,
    blocker: '',
    targets: () => []
  })

  const emit = defineEmits<{
    submit: [event: Event, values: DeployDrawerValues]
    retry: [event: MouseEvent]
    handoff: [event: Event, targets: DeployDrawerTarget[]]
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

  const pending = computed(() => props.loading || props.error !== '')
  const resources = computed<DeployDrawerResource[]>(() => (pending.value ? [] : props.resources))
  const projectGroups = computed<DeployDrawerProjectGroup[]>(() =>
    pending.value ? [] : props.projectGroups.filter((group) => group.projects.length)
  )
  const newProject = computed<DeployDrawerProject>(() => props.newProject ?? { name: '' })
  const environmentChoices = computed<DeployDrawerEnvironment[]>(() =>
    pending.value ? [] : props.environments
  )
  const impacted = computed<DeployDrawerImpact[]>(() => (pending.value ? [] : props.impacted))
  const hasProjects = computed(() => projectGroups.value.length > 0)
  const initial = computed<DeployDrawerValues>(() => ({
    versions: {},
    projectMode: 'existing',
    projectId: '',
    environment: environmentChoices.value[0]?.name ?? '',
    ...props.defaultValues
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

  const changeSummary = computed(
    () =>
      `${changeCount.value} ${changeCount.value === 1 ? 'change goes' : 'changes go'} live in ${environment.value}.`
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

  watch(open, (isOpen) => {
    if (!isOpen) return
    apply(initial.value)
    leaveGuard.commit()
  })

  const blocked = computed(
    () =>
      pending.value ||
      !!props.build ||
      !!props.blocker ||
      props.impactedLoading ||
      props.dependenciesLoadingKeys.length > 0
  )

  const title = computed(() => (props.build ? 'Build and deployment' : 'Deploy'))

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
    v-model:open="open"
    :title="title"
    :blocked="blocked"
    :reason-id="blocker ? blockerId : ''"
    :confirm-close="leaveGuard.confirmLeave"
    :trigger="trigger"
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
      />

      <SettingsGroup
        v-else-if="error"
        label="Deploy targets"
      >
        <div class="flex min-w-0 flex-col items-start gap-(--spacing-sm)">
          <Alert
            severity="danger"
            :label="error"
          />
          <Button
            label="Retry"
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
          label="Resources"
          hint="The service version this deployment sends live, and the version of every module and integration it references."
        >
          <BuildItem
            v-if="build"
            :build="build"
          />
          <DeployResourcesCard
            v-else
            v-model:picks="picks"
            :resources="resources"
            :dependencies-open="dependenciesOpen"
            :dependencies-loading-keys="dependenciesLoadingKeys"
          />
        </SettingsGroup>

        <div
          :inert="!!build || undefined"
          :data-pending="build ? 'true' : undefined"
          class="mt-(--layout-section-gap) flex min-w-0 flex-col data-[pending]:opacity-50"
        >
          <SettingsGroup
            key="settings-group-2"
            v-if="hasProjects"
            label="Project"
            hint="The project whose domains serve the service. Create one to deploy it on a new domain."
          >
            <ProjectCard
              v-model:project-mode="projectMode"
              v-model:project-id="projectId"
              :project="project"
              :project-groups="projectGroups"
              :creatable="!!newProject.name"
            />
          </SettingsGroup>

          <SettingsGroup
            :label="targetLabel"
            :hint="targetHint"
          >
            <EnvironmentChoices
              v-model="environment"
              :label="targetLabel"
              :environments="environmentChoices"
              name="service-deploy-environment"
            />

            <slot
              name="environment-alerts"
              :environment="environment"
              :project="project"
            />
          </SettingsGroup>

          <SettingsGroup
            key="settings-group-3"
            v-if="impacted.length"
            label="Projects impacted"
            hint="This environment deploys with shared Deployment Settings, so the deployment reaches every project below, in every environment they are linked to, and the domains they serve."
          >
            <ImpactedProjects
              :impacted="impacted"
              :loading="impactedLoading"
            />
          </SettingsGroup>
        </div>

        <span
          class="sr-only"
          role="status"
        >
          {{ impactedLoading ? 'Loading the projects this deployment reaches' : '' }}
        </span>
      </fieldset>
    </Transition>
    <template #footer-start>
      <p
        v-if="blocker"
        :id="blockerId"
        class="flex min-w-0 items-start gap-(--spacing-xs) text-body-sm text-(--warning-foreground)"
      >
        <i
          class="az az-triangle-alert mt-0.5 shrink-0 text-body-xs"
          aria-hidden="true"
        />
        <span>{{ blocker }}</span>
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
  <DeployLeaveDialog :guard="leaveGuard" />
</template>
