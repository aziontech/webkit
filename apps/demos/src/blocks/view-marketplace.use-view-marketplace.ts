import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type DeepReadonly,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  reactive,
  readonly,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { MarketplaceCopy } from './view-marketplace.marketplace-copy'
import type { MarketplaceInstall, MarketplaceIntegration } from './view-marketplace.vue'
import type { IntegrationDrawerRun } from './view-marketplace-integration-drawer.vue'

export interface UseViewMarketplaceOptions {
  /** The catalog the page shows; a finished install adds its application to the item. */
  catalog: Ref<MarketplaceIntegration[]>
  /** The applications an integration can be installed on. */
  applications: MaybeRefOrGetter<string[]>
  /** Whether the detail drawer is open. */
  detailOpen: Ref<boolean>
  /** The application picked in the install field. */
  application: Ref<string>
  /** Id of the integration the drawer starts on. */
  defaultIntegration: string
  /** The install request is in flight. */
  installing: MaybeRefOrGetter<boolean>
  /** Why the last install failed. */
  error: MaybeRefOrGetter<string>
  /** The application the last install succeeded on. */
  installedApplication: MaybeRefOrGetter<string>
  /** Sends a valid install request. */
  onInstall: (event: Event, payload: MarketplaceInstall) => void
  /** Opens the application an install finished on, from the success toast. */
  onOpenApplication: (event: MouseEvent, payload: MarketplaceInstall) => void
  /** The block copy, for the install toasts. */
  copy: MaybeRefOrGetter<MarketplaceCopy>
}

export interface UseViewMarketplaceReturn {
  /** The integration the drawer shows. */
  selected: ComputedRef<MarketplaceIntegration | undefined>
  /** The applications the selected integration can still be installed on. */
  available: ComputedRef<string[]>
  /** The application field shows its error. */
  applicationInvalid: ComputedRef<boolean>
  /** The last install run. */
  run: DeepReadonly<IntegrationDrawerRun>
  /** Opens the drawer on an integration, resetting the form when it changes. */
  openDetail: (id: string) => void
  /** Validates the form, then sends the install. */
  install: (event: Event) => void
}

const INSTALL_TOAST = 'marketplace-install'

const announceRun = (
  copy: MarketplaceCopy,
  item: MarketplaceIntegration,
  run: IntegrationDrawerRun,
  configure: () => void,
  reinstall: (event: MouseEvent) => void,
  openApplication: (event: MouseEvent, payload: MarketplaceInstall) => void
) => {
  const { application, reason } = run
  if (run.state === 'running')
    toast.loading(copy.installingToast(item.name, application), {
      description: copy.installingToastDescription,
      id: INSTALL_TOAST
    })
  else if (run.state === 'succeeded')
    toast.success(copy.installedToast(item.name, application), {
      description: copy.installedToastDescription,
      id: INSTALL_TOAST,
      closable: true,
      actions: [
        { label: copy.configure, onClick: configure },
        {
          label: copy.openApplication,
          onClick: (event: MouseEvent) => {
            toast.dismiss(INSTALL_TOAST)
            openApplication(event, { integration: item, application })
          }
        }
      ]
    })
  else
    toast.error(copy.failedToast(item.name, application), {
      description: reason,
      id: INSTALL_TOAST,
      duration: 0,
      closable: true,
      actions: [
        { label: copy.edit, onClick: configure },
        { label: copy.reinstall, onClick: (event: MouseEvent) => reinstall(event) }
      ]
    })
}

interface InstallResults {
  running: () => void
  succeeded: (application: string) => void
  failed: (reason: string) => void
}

interface InstallRunnerState {
  selected: ComputedRef<MarketplaceIntegration | undefined>
  picked: Ref<string>
  showErrors: Ref<boolean>
  detailOpen: Ref<boolean>
  run: IntegrationDrawerRun
  configure: () => void
  install: (event: Event) => void
  openApplication: (event: MouseEvent, payload: MarketplaceInstall) => void
  copy: MaybeRefOrGetter<MarketplaceCopy>
}

const installRunner = (state: InstallRunnerState): InstallResults & { announce: () => void } => {
  const {
    selected,
    picked,
    showErrors,
    detailOpen,
    run,
    configure,
    install,
    openApplication,
    copy
  } = state
  let announced = false
  const announce = () => {
    const item = selected.value
    if (!item || detailOpen.value || run.state === 'idle') {
      toast.dismiss(INSTALL_TOAST)
      return
    }
    if (announced && run.state !== 'running') return
    announced = run.state !== 'running'
    announceRun(toValue(copy), item, run, configure, install, openApplication)
  }

  const showRunning = () => {
    const item = selected.value
    if (!item) return
    const application = picked.value
    announced = false
    Object.assign(run, { state: 'running', application, reason: '' })
    announce()
  }

  const showSucceeded = (application: string) => {
    const item = selected.value
    if (!item) return
    if (!item.installedOn.includes(application))
      item.installedOn = [...item.installedOn, application]
    picked.value = ''
    showErrors.value = false
    announced = false
    Object.assign(run, { state: 'succeeded', application, reason: '' })
    announce()
  }

  const showFailed = (reason: string) => {
    const item = selected.value
    if (!item) return
    const application = run.application || picked.value
    picked.value = application
    announced = false
    Object.assign(run, { state: 'failed', application, reason })
    announce()
  }

  return { announce, running: showRunning, succeeded: showSucceeded, failed: showFailed }
}

const followInstall = (options: UseViewMarketplaceOptions, show: InstallResults) => {
  watch(
    () => toValue(options.installing),
    (next) => {
      if (next) show.running()
      else if (toValue(options.error)) show.failed(toValue(options.error))
    }
  )
  watch(
    () => toValue(options.error),
    (next) => {
      if (next) show.failed(next)
    }
  )
  watch(
    () => toValue(options.installedApplication),
    (next) => {
      if (next) show.succeeded(next)
    }
  )

  onMounted(() => {
    if (toValue(options.installing)) show.running()
    else if (toValue(options.error)) show.failed(toValue(options.error))
    else if (toValue(options.installedApplication))
      show.succeeded(toValue(options.installedApplication))
  })
}

export function useViewMarketplace(options: UseViewMarketplaceOptions): UseViewMarketplaceReturn {
  const { catalog, detailOpen, application: picked } = options

  const selectedId = ref(options.defaultIntegration || 'request-signer')
  const selected = computed<MarketplaceIntegration | undefined>(
    () => catalog.value.find((item) => item.id === selectedId.value) ?? catalog.value[0]
  )
  const available = computed(() =>
    toValue(options.applications).filter((app) => !selected.value?.installedOn.includes(app))
  )

  const showErrors = ref(false)
  const applicationInvalid = computed(() => showErrors.value && !picked.value)

  const run = reactive<IntegrationDrawerRun>({ state: 'idle', application: '', reason: '' })

  const openDetail = (id: string) => {
    if (selectedId.value !== id) {
      selectedId.value = id
      picked.value = ''
      showErrors.value = false
      Object.assign(run, { state: 'idle', application: '', reason: '' })
    }
    detailOpen.value = true
  }

  const configure = () => {
    toast.dismiss(INSTALL_TOAST)
    openDetail(selectedId.value)
  }

  const install = (event: Event) => {
    showErrors.value = true
    const integration = selected.value
    if (!integration || !picked.value || toValue(options.installing)) return
    options.onInstall(event, { integration, application: picked.value })
  }

  const show = installRunner({
    selected,
    picked,
    showErrors,
    detailOpen,
    run,
    configure,
    install,
    openApplication: options.onOpenApplication,
    copy: options.copy
  })
  watch(detailOpen, show.announce)
  followInstall(options, show)

  onScopeDispose(() => toast.dismiss(INSTALL_TOAST))

  return {
    selected,
    available,
    applicationInvalid,
    run: readonly(run),
    openDetail,
    install
  }
}
