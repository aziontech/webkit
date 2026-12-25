<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import {
    sampleDeployments,
    sampleDomains,
    sampleEnvironment,
    sampleEnvironmentNames
  } from './detail-environment.sample'
  import EnvironmentDangerZone from './detail-environment-environment-danger-zone.vue'
  import EnvironmentDeployments from './detail-environment-environment-deployments.vue'
  import EnvironmentDomains from './detail-environment-environment-domains.vue'
  import EnvironmentNotFound from './detail-environment-environment-not-found.vue'
  import EnvironmentSettingsForm from './detail-environment-environment-settings.vue'
  import EnvironmentSettingsSkeleton from './detail-environment-environment-settings-skeleton.vue'
  import EnvironmentSummaryCard from './detail-environment-environment-summary-card.vue'
  import EnvironmentTabBar from './detail-environment-environment-tab-bar.vue'

  /** How a new deployment reaches the environment: Single replaces, Versioned keeps each version at its own URL. */
  export type EnvironmentDeploymentPolicy = 'single_version' | 'versioned_urls'
  /** What crawlers get for robots.txt. */
  export type EnvironmentRobotsPolicy = 'preserve_origin' | 'index' | 'noindex'
  /** How a pushed branch name is matched. */
  export type EnvironmentBranchMode = 'branch_is' | 'branch_starts_with' | 'branch_ends_with'
  /** Where a deployment run stands. */
  export type EnvironmentDeploymentStatus = 'success' | 'running' | 'pending' | 'error' | 'canceled'
  /** Whether a domain answers yet. */
  export type EnvironmentDomainStatus = 'active' | 'pending' | 'error'
  /** The tabs of the page. */
  export type DetailEnvironmentTab = 'overview' | 'settings'

  /** A branch rule that deploys on push. */
  export interface EnvironmentBranchTracking {
    /** How the branch name is matched. */
    mode: EnvironmentBranchMode
    /** The branch name or its part. */
    branch: string
  }

  /** What the Settings tab edits and the save sends. */
  export interface EnvironmentSettings {
    /** The environment name, unique in its service. */
    name: string
    /** What the environment is for; empty when not given. */
    description: string
    /** How a new deployment reaches it. */
    deploymentPolicy: EnvironmentDeploymentPolicy
    /** What crawlers get for robots.txt. */
    robotsPolicy: EnvironmentRobotsPolicy
    /** IPv4 addresses and CIDR ranges allowed in; empty for public access. */
    ipAllowlist: string[]
    /** The branch rule that deploys on push; null when off. */
    branchTracking: EnvironmentBranchTracking | null
  }

  /** A record the page links to by ID. */
  export interface EnvironmentReference {
    /** Its ID, used in the link. */
    id: string
    /** Its name. */
    name: string
  }

  /** One environment of a service. */
  export interface DetailEnvironmentRecord extends EnvironmentSettings {
    /** The environment ID. */
    id: string
    /** The service (workload) it belongs to. */
    service: EnvironmentReference
    /** The Deployment Setting that builds it; null when none is bound. */
    deploymentSetting: EnvironmentReference | null
    /** When it was created. */
    createdAt: Date
    /** Who created it. */
    createdBy: string
  }

  /** One deployment run to the environment. */
  export interface EnvironmentDeployment {
    /** The run ID. */
    id: string
    /** The version it deployed. */
    version: string
    /** Where it stands. */
    status: EnvironmentDeploymentStatus
    /** It serves the environment now. */
    current: boolean
    /** How long it took; empty while running. */
    duration: string
    /** Who started it. */
    author: string
    /** When it started. */
    deployedAt: Date
  }

  /** One domain that routes to the environment. */
  export interface EnvironmentDomain {
    /** The domain ID. */
    id: string
    /** The host name. */
    name: string
    /** The certificate it serves. */
    certificate: string
    /** Whether it answers yet. */
    status: EnvironmentDomainStatus
  }

  /** Replacements for any string of the page's copy catalog, key by key. */
  export type DetailEnvironmentLabels = Partial<EnvironmentCopy>

  export interface DetailEnvironmentProps {
    /** The environment. Left out, the sample renders. */
    environment?: DetailEnvironmentRecord
    /** The latest runs to it, newest first. */
    deployments?: EnvironmentDeployment[]
    /** The domains that route to it. */
    domains?: EnvironmentDomain[]
    /** Names of every environment of the service, to keep a rename unique. */
    environmentNames?: string[]
    /** The environment is loading: the tab bar stays and the body shows skeletons. */
    loading?: boolean
    /** Why it could not load; a danger alert with Try again takes the body. */
    error?: string
    /** No environment has this ID: the page says so with a way back. */
    notFound?: boolean
    /** The ID the address asked for, named on the not-found page. */
    environmentId?: string
    /** Unsaved edits the Settings form opens with. */
    draft?: Partial<EnvironmentSettings>
    /** The save is in flight. */
    saving?: boolean
    /** Why the save failed; the edits stay. */
    saveError?: string
    /** Why the environment cannot be deleted, such as the service's only environment; empty when it can. */
    deleteDisabledReason?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused. */
    deleteError?: string
    /** Raises the success toast, the environment name and deleted, when the delete lands; pass false when the app raises its own. */
    notify?: boolean
    /** Replaces any string of the copy catalog, key by key, to translate or reword the page. */
    labels?: DetailEnvironmentLabels
  }

  const props = withDefaults(defineProps<DetailEnvironmentProps>(), {
    environment: undefined,
    deployments: undefined,
    domains: undefined,
    environmentNames: undefined,
    loading: false,
    error: '',
    notFound: false,
    environmentId: '',
    draft: undefined,
    saving: false,
    saveError: '',
    deleteDisabledReason: '',
    deleting: false,
    deleteError: '',
    notify: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, values: EnvironmentSettings]
    delete: [event: Event, environment: DetailEnvironmentRecord]
    retry: [event: MouseEvent]
    deploy: [event: MouseEvent]
    'add-domain': [event: MouseEvent]
    'deployment-click': [event: MouseEvent | KeyboardEvent, deployment: EnvironmentDeployment]
  }>()

  const tab = defineModel<DetailEnvironmentTab>('tab', { default: 'overview' })
  const deleteOpen = defineModel<boolean>('deleteOpen', { default: false })

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const blank = computed(() => props.loading || Boolean(props.error))
  const record = computed(() => props.environment ?? (blank.value ? null : sampleEnvironment))
  const deployments = computed(
    () => props.deployments ?? (blank.value || props.environment ? [] : sampleDeployments)
  )
  const domains = computed(
    () => props.domains ?? (blank.value || props.environment ? [] : sampleDomains)
  )
  const takenNames = computed(
    () => props.environmentNames ?? (props.environment ? [] : sampleEnvironmentNames)
  )

  const servingVersion = computed(() => deployments.value.find((run) => run.current)?.version ?? '')
  const deployingVersion = computed(
    () => deployments.value.find((run) => run.status === 'running')?.version ?? ''
  )

  const settingsEl = ref<{ confirmLeave: () => Promise<boolean> } | null>(null)
  defineExpose({
    /** Asks before leaving with unsaved settings; resolves true when the page may be left. */
    confirmLeave: () => settingsEl.value?.confirmLeave() ?? Promise.resolve(true)
  })

  const dirty = ref(false)
  watch(
    () => props.deleting,
    (now, before) => {
      if (!before || now || props.deleteError || !deleteOpen.value) return
      deleteOpen.value = false
      if (props.notify && record.value)
        toast.success(copy.value.deleted(record.value.name), { id: 'delete-environment-result' })
    }
  )

  const confirmDelete = (event: Event) => {
    if (record.value && !props.deleting) emit('delete', event, record.value)
  }
</script>

<template>
  <div
    data-block="detail/detail-environment"
    class="flex min-h-0 flex-1 flex-col"
  >
    <EnvironmentNotFound
      v-if="notFound"
      :environment-id="environmentId"
      :labels="labels"
    />
    <template v-else>
      <h1 class="sr-only">{{ record?.name ?? copy.pageHeading }}</h1>
      <EnvironmentTabBar
        v-model="tab"
        :dirty="dirty"
        :labels="labels"
      />
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <section
          class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
        >
          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <template v-else>
            <div
              v-show="tab === 'overview'"
              class="flex min-w-0 flex-col gap-(--layout-section-gap)"
            >
              <EnvironmentSummaryCard
                :environment="record"
                :serving-version="servingVersion"
                :deploying-version="deployingVersion"
                :labels="labels"
              />
              <EnvironmentDeployments
                :deployments="deployments"
                :environment-name="record?.name ?? copy.fallbackName"
                :environment-id="record?.id ?? ''"
                :loading="loading"
                :labels="labels"
                @deploy="(event) => emit('deploy', event)"
                @row-click="(event, run) => emit('deployment-click', event, run)"
              />
              <EnvironmentDomains
                :domains="domains"
                :environment-name="record?.name ?? copy.fallbackName"
                :loading="loading"
                :labels="labels"
                @add-domain="(event) => emit('add-domain', event)"
              />
            </div>
            <EnvironmentSettingsForm
              v-if="record"
              v-show="tab === 'settings'"
              ref="settingsEl"
              v-model:dirty="dirty"
              :settings="record"
              :deployment-setting-name="record.deploymentSetting?.name ?? ''"
              :draft="draft"
              :taken-names="takenNames"
              :saving="saving"
              :save-error="saveError"
              :labels="labels"
              @save="(event, values) => emit('save', event, values)"
              @reveal="tab = 'settings'"
            >
              <EnvironmentDangerZone
                v-model:open="deleteOpen"
                :name="record.name"
                :domain-names="domains.map((domain) => domain.name)"
                :disabled-reason="deleteDisabledReason"
                :deleting="deleting"
                :error="deleteError"
                :labels="labels"
                @confirm="confirmDelete"
              />
            </EnvironmentSettingsForm>
            <EnvironmentSettingsSkeleton
              v-else-if="tab === 'settings'"
              :labels="labels"
            />
          </template>
        </section>
      </div>
    </template>
  </div>
</template>
