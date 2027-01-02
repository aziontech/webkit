import { toast } from '@aziontech/ui/toast'
import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onMounted,
  onScopeDispose,
  reactive,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import type { MarketplaceCopy } from './view-marketplace.marketplace-copy'
import type { MarketplaceInstall, MarketplaceIntegration } from './view-marketplace.vue'
import type { IntegrationRun } from './view-marketplace-integration-drawer.vue'

export interface UseViewMarketplaceOptions {
  /** The catalog the page shows; a finished install adds its application to the item. */
  catalog: Ref<MarketplaceIntegration[]>
  /** Id of the integration whose drawer is open; empty while it is closed. */
  activeKey: Ref<string>
  /** Application the run starts on, for a page that opens on a run already in flight. */
  defaultApplication: string
  /** The install request is in flight. */
  installing: MaybeRefOrGetter<boolean>
  /** Why the last install failed. */
  error: MaybeRefOrGetter<string>
  /** The application the last install succeeded on. */
  installedApplication: MaybeRefOrGetter<string>
  /** Sends an install request. */
  onInstall: (event: Event, payload: MarketplaceInstall) => void
  /** Opens the application an install finished on, from the success toast. */
  onOpenApplication: (event: MouseEvent, payload: MarketplaceInstall) => void
  /** The block copy, for the install toasts. */
  copy: MaybeRefOrGetter<MarketplaceCopy>
}

export interface UseViewMarketplaceReturn {
  /** The integration the drawer shows, kept while it closes. */
  selected: ComputedRef<MarketplaceIntegration | undefined>
  /** The last run of the open integration; idle when it has none. */
  run: ComputedRef<IntegrationRun>
  /** Sends the install of the open integration on one application. */
  install: (event: Event, application: string) => void
}

const INSTALL_TOAST = 'marketplace-install'

interface AnnounceActions {
  open: () => void
  reinstall: (event: MouseEvent) => void
  openApplication: (event: MouseEvent, payload: MarketplaceInstall) => void
}

const announceRun = (
  copy: MarketplaceCopy,
  item: MarketplaceIntegration,
  run: IntegrationRun,
  actions: AnnounceActions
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
        { label: copy.configure, onClick: actions.open },
        {
          label: copy.openApplication,
          onClick: (event: MouseEvent) => {
            toast.dismiss(INSTALL_TOAST)
            actions.openApplication(event, { integration: item, application })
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
        { label: copy.edit, onClick: actions.open },
        { label: copy.reinstall, onClick: (event: MouseEvent) => actions.reinstall(event) }
      ]
    })
}

interface InstallResults {
  running: () => void
  succeeded: (application: string) => void
  failed: (reason: string) => void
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

function useShownIntegration(
  catalog: Ref<MarketplaceIntegration[]>,
  activeKey: Ref<string>
): {
  find: (id: string) => MarketplaceIntegration | undefined
  selected: ComputedRef<MarketplaceIntegration | undefined>
} {
  const find = (id: string) => catalog.value.find((item) => item.id === id)
  const shownKey = ref(activeKey.value)
  watch(activeKey, (next) => {
    if (next) shownKey.value = next
  })
  return { find, selected: computed(() => (shownKey.value ? find(shownKey.value) : undefined)) }
}

const markInstalled = (item: MarketplaceIntegration | undefined, application: string) => {
  if (item && !item.installedOn.includes(application))
    item.installedOn = [...item.installedOn, application]
}

const visibleRun = (
  selected: MarketplaceIntegration | undefined,
  state: IntegrationRun
): IntegrationRun =>
  selected && state.key === selected.id
    ? { ...state }
    : { key: selected?.id ?? '', state: 'idle', application: '', reason: '' }

export function useViewMarketplace(options: UseViewMarketplaceOptions): UseViewMarketplaceReturn {
  const { catalog, activeKey } = options
  const { find, selected } = useShownIntegration(catalog, activeKey)

  const state = reactive<IntegrationRun>({
    key: activeKey.value,
    state: 'idle',
    application: options.defaultApplication,
    reason: ''
  })
  const runItem = computed(() => find(state.key))

  const run = computed(() => visibleRun(selected.value, state))

  let announced = false
  const announce = () => {
    const item = runItem.value
    if (!item || activeKey.value === state.key || state.state === 'idle') {
      toast.dismiss(INSTALL_TOAST)
      return
    }
    if (announced && state.state !== 'running') return
    announced = state.state !== 'running'
    announceRun(toValue(options.copy), item, state, {
      open: openRun,
      reinstall,
      openApplication: options.onOpenApplication
    })
  }

  const settle = (next: Partial<IntegrationRun>) => {
    announced = false
    Object.assign(state, next)
    announce()
  }

  const send = (event: Event, item: MarketplaceIntegration, application: string) => {
    if (!application || toValue(options.installing)) return
    Object.assign(state, { key: item.id, application })
    options.onInstall(event, { integration: item, application })
  }

  function openRun() {
    toast.dismiss(INSTALL_TOAST)
    activeKey.value = state.key
  }

  function reinstall(event: Event) {
    if (runItem.value) send(event, runItem.value, state.application)
  }

  const install = (event: Event, application: string) => {
    if (selected.value) send(event, selected.value, application)
  }

  followInstall(options, {
    running: () => settle({ state: 'running', reason: '' }),
    succeeded: (application) => {
      markInstalled(runItem.value, application)
      settle({ state: 'succeeded', application, reason: '' })
    },
    failed: (reason) => settle({ state: 'failed', reason })
  })

  watch(activeKey, announce)
  onScopeDispose(() => toast.dismiss(INSTALL_TOAST))

  return { selected, run, install }
}
