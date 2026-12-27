<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import EmptyState from '@aziontech/ui/empty-state'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Spinner from '@aziontech/ui/spinner'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, watch } from 'vue'

  import { type ReleaseRunOutcome, useReleaseRun } from './composables/use-release-run'
  import {
    cloneResource,
    confirmMessage,
    type ReleaseImpactState,
    type ReleaseReach,
    resolvedVersion,
    setDependencyVersion,
    successMessage
  } from './lib/release-impact'
  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from './lib/release-impact-copy'
  import OutcomeActions from './parts/outcome-actions.vue'
  import ReleaseImpactPanel from './parts/release-impact-panel.vue'
  import ReleaseResourceCard from './parts/release-resource-card.vue'
  import ResourcePicker from './parts/resource-picker.vue'
  import type {
    ReleaseImpactResource,
    ReleaseImpactResourceOption,
    ReleaseImpactSettings
  } from './types'

  export type {
    ReleaseImpactDependency,
    ReleaseImpactDependencyGroup,
    ReleaseImpactEnvironment,
    ReleaseImpactProject,
    ReleaseImpactResource,
    ReleaseImpactResourceOption,
    ReleaseImpactResourceType,
    ReleaseImpactSettings,
    ReleaseImpactVersion
  } from './types'

  /** Copy that replaces the English defaults, key by key. */
  export type ReleaseImpactLabels = Partial<ReleaseImpactCopy>

  export interface ReleaseImpactProps {
    /** The resources the release deploys; switches and version picks edit a local copy. Left out or empty, the page says there is nothing to release. */
    resources?: ReleaseImpactResource[]
    /** The Deployment Settings the release reaches, with their environments and projects. Left out or empty, the Impact card says no projects deploy with it yet. */
    impact?: ReleaseImpactSettings[]
    /** The impact is being computed. */
    loading?: boolean
    /** Why the impact could not be read, shown in the warning alert with Try again. */
    error?: string
    /** The projects list came back truncated, so the impact may be incomplete. */
    truncated?: boolean
    /** The release is deploying. */
    deploying?: boolean
    /** The last run deployed the release. */
    deployed?: boolean
    /** Why the last run failed, shown in the danger alert with Edit and Redeploy. */
    deployError?: string
    /** The resource the last run was refused on, by name; its card's Version field shows the reason. */
    failedResource?: string
    /** Why that resource was refused, shown under its Version field. */
    failedReason?: string
    /** Where Cancel goes: the resource the release started from. Left out, Cancel is a button that only emits `cancel`. */
    cancelHref?: string
    /** The resources the release can start from; given, a Resource picker heads the page, bound with `v-model:resource`. */
    resourceOptions?: ReleaseImpactResourceOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: ReleaseImpactLabels
  }

  const props = withDefaults(defineProps<ReleaseImpactProps>(), {
    resources: () => [],
    impact: () => [],
    loading: false,
    error: '',
    truncated: false,
    deploying: false,
    deployed: false,
    deployError: '',
    failedResource: '',
    failedReason: '',
    cancelHref: undefined,
    resourceOptions: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Deploy release was confirmed, or Redeploy pressed; carries the included resources at their versions. */
    deploy: [event: MouseEvent, resources: ReleaseImpactResource[]]
    /** Try again in the unavailable impact alert. */
    retry: [event: MouseEvent]
    /** Edit in the outcome alert; focus moves to the resources. */
    edit: [event: MouseEvent]
    /** Cancel was pressed; the page goes back to where the release started. */
    cancel: [event: MouseEvent]
  }>()

  /** The resource the release starts from, picked in the Resource picker. */
  const resource = defineModel<string>('resource', { default: '' })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))

  const cards = ref<ReleaseImpactResource[]>([])
  watch(
    () => props.resources,
    (next) => {
      cards.value = next.map(cloneResource)
    },
    { immediate: true }
  )

  const impactState = computed<ReleaseImpactState>(() => {
    if (props.loading) return 'loading'
    if (props.error) return 'unavailable'
    return props.truncated ? 'partial' : 'ready'
  })
  const impactView = ref('tree')
  const confirmOpen = ref(false)
  const dismissed = ref(false)
  const resourcesHeadingEl = ref<HTMLElement | null>(null)
  const resourcesEl = ref<HTMLElement | null>(null)

  const deploying = computed(() => props.deploying)
  const outcome = computed<ReleaseRunOutcome>(() => {
    if (dismissed.value || props.deploying) return ''
    if (props.deployError) return 'failed'
    return props.deployed ? 'succeeded' : ''
  })

  const refused = computed(() => !props.deploying && !!props.deployError)

  const included = computed(() => cards.value.filter((card) => card.enabled))

  const missing = computed(() =>
    included.value.filter((card) => !card.readonly && !card.versions.length)
  )

  const projects = computed(() =>
    props.impact.flatMap((settings) =>
      settings.environments.flatMap((environment) => environment.projects)
    )
  )

  const environments = computed(() =>
    props.impact.flatMap((settings) => settings.environments.map((environment) => environment.name))
  )

  const impactSummary = computed(() =>
    copy.value.impactSummary(
      copy.value.projectsCount(projects.value.length),
      copy.value.environmentsCount(environments.value.length),
      copy.value.settingsCount(props.impact.length)
    )
  )

  const blocker = computed(() => {
    const [firstMissing] = missing.value
    return firstMissing ? copy.value.missingVersion(firstMissing.name) : ''
  })

  const computing = computed(() => impactState.value === 'loading')

  const canDeploy = computed(
    () => !deploying.value && !missing.value.length && included.value.length > 0
  )

  const { formatList } = useLocale()

  const releaseLine = computed(() =>
    formatList(
      included.value
        .filter((card) => !card.readonly)
        .map((card) => `${card.name} ${resolvedVersion(card)}`)
    )
  )

  const reach = computed<ReleaseReach>(() => ({
    state: impactState.value,
    release: releaseLine.value,
    projects: projects.value.length,
    environments: formatList(environments.value)
  }))

  const unavailableMessage = computed(() =>
    impactState.value === 'partial' ? copy.value.truncated : props.error
  )

  const edit = async (event: MouseEvent) => {
    dismissed.value = true
    emit('edit', event)
    await nextTick()
    const failedField = resourcesEl.value?.querySelector<HTMLElement>(
      '[data-failed] [aria-invalid="true"]'
    )
    if (failedField) failedField.focus()
    else resourcesHeadingEl.value?.focus()
  }

  const deploy = (event: MouseEvent) => {
    emit('deploy', event, included.value.map(cloneResource))
  }

  const confirmDeploy = (event: MouseEvent) => {
    confirmOpen.value = false
    deploy(event)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.deployRelease,
    group: () => copy.value.shortcutGroup,
    when: () => canDeploy.value && !confirmOpen.value,
    handler: () => {
      confirmOpen.value = true
    }
  })

  watch(
    () => [props.deploying, props.deployed, props.deployError],
    () => {
      dismissed.value = false
    }
  )

  useReleaseRun({
    deploying: () => props.deploying,
    outcome,
    deployError: () => props.deployError,
    releaseLine,
    copy,
    onEdit: () => emit('edit', new MouseEvent('click')),
    onRestart: () => deploy(new MouseEvent('click'))
  })
</script>

<template>
  <div
    data-block="create/create-release-impact"
    class="flex min-h-dvh flex-col bg-(--bg-canvas)"
  >
    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <div
        class="layout-column-focused layout-boundary flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
      >
        <PageHeader
          :title="copy.title"
          :description="copy.description"
          size="large"
        />

        <ResourcePicker
          v-if="resourceOptions?.length"
          v-model="resource"
          :options="resourceOptions"
          :disabled="deploying"
          :labels="labels"
        />

        <Alert
          key="alert-1"
          v-if="outcome === 'failed'"
          severity="danger"
          :label="copy.deployFailed(deployError)"
        >
          <template #actions>
            <OutcomeActions
              :labels="labels"
              @edit="edit"
              @redeploy="deploy"
            />
          </template>
        </Alert>
        <Alert
          key="alert-2"
          v-else-if="outcome === 'succeeded'"
          severity="success"
          :label="successMessage(copy, reach)"
        >
          <template #actions>
            <OutcomeActions
              :labels="labels"
              @edit="edit"
              @redeploy="deploy"
            />
          </template>
        </Alert>

        <div
          class="grid min-w-0 items-start gap-(--layout-section-gap) xl:grid-cols-[minmax(0,1fr)_minmax(var(--container-xs),var(--container-sm))]"
        >
          <section
            ref="resourcesEl"
            aria-labelledby="release-impact-resources"
            class="flex min-w-0 flex-col gap-(--layout-group-gap)"
          >
            <h2
              id="release-impact-resources"
              ref="resourcesHeadingEl"
              tabindex="-1"
              class="text-title-sm text-(--text-default) focus-visible:outline-none"
            >
              {{ copy.resources }}
            </h2>

            <EmptyState
              v-if="!cards.length"
              bordered
              icon="az az-box"
              :heading-level="3"
              :title="copy.noResources"
              :description="copy.noResourcesDescription"
            />
            <ReleaseResourceCard
              v-for="(card, index) in cards"
              :key="`${card.type}-${card.name}`"
              :card="card"
              :deploying="deploying"
              :failure="refused && card.name === failedResource ? failedReason : ''"
              :labels="labels"
              @update:card="(next) => (cards[index] = next)"
              @dependency-version="
                (type, name, versionId) => setDependencyVersion(cards, type, name, versionId)
              "
            />
          </section>

          <div class="min-w-0 xl:sticky xl:top-(--layout-boundary-start)">
            <ReleaseImpactPanel
              v-model:view="impactView"
              :state="impactState"
              :tree="impact"
              :summary="impactSummary"
              :projects="projects"
              :environments="environments"
              :unavailable-message="unavailableMessage"
              :labels="labels"
              @retry="(event: MouseEvent) => emit('retry', event)"
            />
          </div>
        </div>
      </div>

      <SaveBar
        variant="docked"
        column="focused"
      >
        <template #leading>
          <p
            v-if="blocker"
            class="flex items-center gap-(--spacing-xs) text-body-sm text-(--text-default)"
          >
            <i
              class="az az-triangle-alert shrink-0 text-(--warning-mark)"
              aria-hidden="true"
            />
            {{ blocker }}
          </p>
          <p
            v-else-if="computing"
            class="flex items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)"
            data-testid="create-release-impact__computing"
          >
            <Spinner class="size-4" />
            {{ copy.computingImpact }}
          </p>
          <p
            v-else
            class="text-body-sm text-(--text-muted) max-md:hidden"
          >
            {{ copy.deployHint }}
          </p>
        </template>
        <template #actions>
          <div
            class="flex w-full gap-(--spacing-xs) @xl/save-bar:w-fit @xl/save-bar:gap-(--spacing-sm)"
          >
            <div class="flex min-w-0 flex-1 @xl/save-bar:flex-none">
              <Button
                class="w-full"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                :href="cancelHref"
                :disabled="deploying"
                @click="(event: MouseEvent) => emit('cancel', event)"
              />
            </div>
            <div class="min-w-0 flex-1 @xl/save-bar:flex-none">
              <ConfirmDialog
                v-model:open="confirmOpen"
                :title="copy.confirmTitle"
                :description="confirmMessage(copy, reach)"
                :confirm-label="copy.deployRelease"
                variant="primary"
                size="small"
                :disabled="!canDeploy"
                @confirm="confirmDeploy"
              >
                <template #trigger>
                  <span class="flex">
                    <Button
                      class="w-full"
                      variant="primary"
                      size="medium"
                      icon="az az-cloud-upload"
                      :disabled="!canDeploy"
                      :loading="deploying"
                      :aria-keyshortcuts="
                        shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined
                      "
                    >
                      {{ deploying ? copy.deploying : copy.deployRelease }}
                      <span
                        v-if="!deploying && shortcutsEnabled"
                        class="max-lg:hidden"
                        aria-hidden="true"
                      >
                        <Kbd
                          meta
                          key-name="enter"
                          size="small"
                        />
                      </span>
                    </Button>
                  </span>
                </template>
              </ConfirmDialog>
            </div>
          </div>
        </template>
      </SaveBar>
    </main>
  </div>
</template>
