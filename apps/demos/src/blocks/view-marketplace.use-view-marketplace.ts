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

const announceRun = (
  item: MarketplaceIntegration,
  run: IntegrationRun,
  open: () => void,
  reinstall: (event: MouseEvent) => void
) => {
  const { application, reason } = run
  if (run.state === 'running')
    toast.loading(`Installing ${item.name} on ${application}…`, {
      description: 'It keeps running while you work elsewhere.',
      id: INSTALL_TOAST
    })
  else if (run.state === 'succeeded')
    toast.success(`${item.name} is installed on ${application}.`, {
      description: 'It runs from the next request to the application.',
      id: INSTALL_TOAST,
      closable: true,
      actions: [
        { label: 'Configure', onClick: open },
        { label: 'Open application', onClick: () => toast.dismiss(INSTALL_TOAST) }
      ]
    })
  else
    toast.error(`${item.name} wasn't installed on ${application}.`, {
      description: reason,
      id: INSTALL_TOAST,
      duration: 0,
      closable: true,
      actions: [
        { label: 'Edit', onClick: open },
        { label: 'Reinstall', onClick: (event: MouseEvent) => reinstall(event) }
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

export function useViewMarketplace(options: UseViewMarketplaceOptions): UseViewMarketplaceReturn {
  const { catalog, activeKey } = options

  const find = (id: string) => catalog.value.find((item) => item.id === id)
  const shownKey = ref(activeKey.value)
  watch(activeKey, (next) => {
    if (next) shownKey.value = next
  })
  const selected = computed(() => (shownKey.value ? find(shownKey.value) : undefined))

  const state = reactive<IntegrationRun>({
    key: activeKey.value,
    state: 'idle',
    application: options.defaultApplication,
    reason: ''
  })
  const runItem = computed(() => find(state.key))

  const run = computed<IntegrationRun>(() =>
    selected.value && state.key === selected.value.id
      ? { ...state }
      : { key: selected.value?.id ?? '', state: 'idle', application: '', reason: '' }
  )

  let announced = false
  const announce = () => {
    const item = runItem.value
    if (!item || activeKey.value === state.key || state.state === 'idle') {
      toast.dismiss(INSTALL_TOAST)
      return
    }
    if (announced && state.state !== 'running') return
    announced = state.state !== 'running'
    announceRun(item, state, openRun, reinstall)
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
    const item = runItem.value
    if (item) send(event, item, state.application)
  }

  const install = (event: Event, application: string) => {
    const item = selected.value
    if (item) send(event, item, application)
  }

  followInstall(options, {
    running: () => settle({ state: 'running', reason: '' }),
    succeeded: (application) => {
      const item = runItem.value
      if (item && !item.installedOn.includes(application))
        item.installedOn = [...item.installedOn, application]
      settle({ state: 'succeeded', application, reason: '' })
    },
    failed: (reason) => settle({ state: 'failed', reason })
  })

  watch(activeKey, announce)
  onScopeDispose(() => toast.dismiss(INSTALL_TOAST))

  return { selected, run, install }
}
