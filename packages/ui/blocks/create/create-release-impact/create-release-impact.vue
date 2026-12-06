<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useAsyncRun } from '@aziontech/ui/use-async-run'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'

  import { cloneResource, plural, resolvedVersion } from './lib/release-impact'
  import OutcomeActions from './parts/outcome-actions.vue'
  import ReleaseImpactPanel from './parts/release-impact-panel.vue'
  import ReleaseResourceCard from './parts/release-resource-card.vue'
  import ResourcePicker from './parts/resource-picker.vue'
  import { sampleImpact, sampleResources } from './sample'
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

  export interface ReleaseImpactProps {
    /** The resources the release deploys; switches and version picks edit a local copy. Left out, the sample renders. */
    resources?: ReleaseImpactResource[]
    /** The Deployment Settings the release reaches, with their environments and projects. Left out, the sample renders. */
    impact?: ReleaseImpactSettings[]
    /** The impact is being computed. */
    loading?: boolean
    /** Why the impact could not be read, shown in the warning alert with Retry. */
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
  }

  type ImpactState = 'ready' | 'loading' | 'partial' | 'unavailable'
  type Outcome = '' | 'failed' | 'succeeded'

  const props = withDefaults(defineProps<ReleaseImpactProps>(), {
    resources: undefined,
    impact: undefined,
    loading: false,
    error: '',
    truncated: false,
    deploying: false,
    deployed: false,
    deployError: '',
    failedResource: '',
    failedReason: '',
    cancelHref: undefined,
    resourceOptions: undefined
  })

  const emit = defineEmits<{
    /** Deploy release was confirmed, or Redeploy pressed; carries the included resources at their versions. */
    deploy: [event: MouseEvent, resources: ReleaseImpactResource[]]
    /** Retry in the unavailable impact alert. */
    retry: [event: MouseEvent]
    /** Edit in the outcome alert; focus moves to the resources. */
    edit: [event: MouseEvent]
    /** Cancel was pressed; the page goes back to where the release started. */
    cancel: [event: MouseEvent]
  }>()

  /** The resource the release starts from, picked in the Resource picker. */
  const resource = defineModel<string>('resource', { default: '' })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const RUN_TOAST = `release-impact-run-${useId()}`
  const { startRun, settleRun } = useAsyncRun()
  const mounted = ref(true)
  const reportsInline = () => mounted.value && globalThis.document?.visibilityState !== 'hidden'

  const cards = ref<ReleaseImpactResource[]>([])
  watch(
    () => props.resources ?? sampleResources,
    (next) => {
      cards.value = next.map(cloneResource)
    },
    { immediate: true }
  )

  const impactTree = computed<ReleaseImpactSettings[]>(
    () => props.impact ?? (props.loading || props.error ? [] : sampleImpact)
  )

  const impactState = computed<ImpactState>(() => {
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
  const outcome = computed<Outcome>(() => {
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
    impactTree.value.flatMap((settings) =>
      settings.environments.flatMap((environment) => environment.projects)
    )
  )

  const environments = computed(() =>
    impactTree.value.flatMap((settings) =>
      settings.environments.map((environment) => environment.name)
    )
  )

  const impactSummary = computed(
    () =>
      `This release reaches ${plural(projects.value.length, 'project', 'projects')} ` +
      `in ${plural(environments.value.length, 'environment', 'environments')} ` +
      `through ${plural(impactTree.value.length, 'Deployment Setting', 'Deployment Settings')}.`
  )

  const blocker = computed(() => {
    if (missing.value.length)
      return `${missing.value[0].name} has no Ready version, so the release cannot be deployed.`
    if (impactState.value === 'loading') return 'Computing impact…'
    return ''
  })

  const canDeploy = computed(() => !deploying.value && !missing.value.length)

  const releaseLine = computed(() =>
    included.value
      .filter((card) => !card.readonly)
      .map((card) => `${card.name} ${resolvedVersion(card)}`)
      .join(', ')
  )

  const confirmBody = computed(
    () =>
      `${releaseLine.value} go into traffic on ${plural(projects.value.length, 'project', 'projects')} in ${environments.value.join(' and ')}. Resources left out keep the version they serve now.`
  )

  const unavailableMessage = computed(() =>
    impactState.value === 'partial'
      ? 'The projects list was truncated, so these numbers may be incomplete. You can still deploy.'
      : props.error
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
    label: 'Deploy release',
    group: 'Page',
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

  watch(
    () => props.deploying,
    (running) => {
      if (!running) return
      startRun({
        id: RUN_TOAST,
        kind: 'deploy',
        label: 'release',
        running: {
          title: 'Deploying release…',
          description: `${releaseLine.value}. It keeps running if you leave.`
        },
        reportsInline,
        onEdit: () => emit('edit', new MouseEvent('click')),
        onRestart: () => deploy(new MouseEvent('click'))
      })
    },
    { immediate: true }
  )

  watch(outcome, (next) => {
    if (next === 'failed') {
      settleRun(RUN_TOAST, {
        status: 'failed',
        error: props.deployError,
        message: { title: "The release wasn't deployed.", description: props.deployError }
      })
    } else if (next === 'succeeded') {
      settleRun(RUN_TOAST, {
        status: 'succeeded',
        message: {
          title: 'Release deployed.',
          description: `${releaseLine.value} serve traffic now.`
        }
      })
    }
  })

  onBeforeUnmount(() => {
    mounted.value = false
  })
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-(--bg-canvas)">
    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <div
        class="layout-column-focused layout-boundary flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)"
      >
        <PageHeader
          title="Review and deploy"
          description="Check the resources this release deploys and everything it reaches, then deploy it."
          size="large"
        />

        <ResourcePicker
          v-if="resourceOptions?.length"
          v-model="resource"
          :options="resourceOptions"
          :disabled="deploying"
        />

        <Alert
          key="alert-1"
          v-if="outcome === 'failed'"
          severity="danger"
          :label="`The release wasn't deployed. ${deployError} Nothing changed in traffic.`"
        >
          <template #actions>
            <OutcomeActions
              @edit="edit"
              @redeploy="deploy"
            />
          </template>
        </Alert>
        <Alert
          key="alert-2"
          v-else-if="outcome === 'succeeded'"
          severity="success"
          :label="`Release deployed. ${releaseLine} serve ${plural(projects.length, 'project', 'projects')} now.`"
        >
          <template #actions>
            <OutcomeActions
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
              Resources
            </h2>

            <ReleaseResourceCard
              v-for="(card, index) in cards"
              :key="card.type"
              v-model:card="cards[index]"
              :deploying="deploying"
              :failure="refused && card.name === failedResource ? failedReason : ''"
            />
          </section>

          <div class="min-w-0 xl:sticky xl:top-(--layout-boundary-start)">
            <ReleaseImpactPanel
              v-model:view="impactView"
              :state="impactState"
              :tree="impactTree"
              :summary="impactSummary"
              :projects="projects"
              :environments="environments"
              :unavailable-message="unavailableMessage"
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
            class="flex items-center gap-(--spacing-xs) text-body-sm text-(--warning-foreground)"
          >
            <i
              class="az az-triangle-alert shrink-0"
              aria-hidden="true"
            />
            {{ blocker }}
          </p>
          <p
            v-else
            class="text-body-sm text-(--text-muted) max-md:hidden"
          >
            Deploying puts every included resource into traffic at the version shown.
          </p>
        </template>
        <template #actions>
          <div
            class="flex w-full gap-(--spacing-xs) @xl/save-bar:w-fit @xl/save-bar:gap-(--spacing-sm)"
          >
            <div class="min-w-0 flex-1 @xl/save-bar:flex-none">
              <Button
                class="w-full"
                label="Cancel"
                variant="outline"
                size="medium"
                :href="cancelHref"
                :disabled="deploying"
                @click="(event: MouseEvent) => emit('cancel', event)"
              />
            </div>
            <ConfirmDialog
              v-model:open="confirmOpen"
              title="Deploy this release?"
              :description="confirmBody"
              confirm-label="Deploy release"
              variant="primary"
              size="small"
              :disabled="!canDeploy"
              @confirm="confirmDeploy"
            >
              <template #trigger>
                <div class="min-w-0 flex-1 @xl/save-bar:flex-none">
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
                    {{ deploying ? 'Deploying…' : 'Deploy release' }}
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
                </div>
              </template>
            </ConfirmDialog>
          </div>
        </template>
      </SaveBar>
    </main>
  </div>
</template>
