import { type Ref, watch } from 'vue'

import type { VersionDetailEnvironment } from '../detail-version.vue'
import { ADD_ENVIRONMENT, ADD_VERSION } from '../detail-version-states'

export interface UseVersionNavigationOptions {
  /** Id of the viewed version. */
  viewedId: () => string
  /** The environments of the trail. */
  environments: () => VersionDetailEnvironment[]
  /** The `version-id` model. */
  versionId: Ref<string>
  /** The `environment` model. */
  environment: Ref<string>
  /** Asks before a dirty draft is left; resolves true to go on. */
  confirmLeave: () => Promise<boolean>
  /** Emits `open-version`. */
  onOpen: (event: Event, versionId: string) => void
  /** Emits `version-change`. */
  onChange: (event: Event, versionId: string) => void
}

export interface UseVersionNavigationReturn {
  /** Opens a version from a history link or an option; the app owns it once it prevents the event. */
  openVersion: (event: Event, next: string) => Promise<void>
  /** Opens the version picked in the switcher. */
  pickVersion: (value: unknown) => void
  /** Moves to the version live in the environment picked, then to the environment once the page is on that version. */
  pickEnvironment: (value: unknown) => void
}

const newTab = (event: Event) =>
  event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)

export function useVersionNavigation(
  options: UseVersionNavigationOptions
): UseVersionNavigationReturn {
  let awaited: { environment: string; versionId: string } | undefined

  watch(options.viewedId, (id) => {
    if (awaited?.versionId === id) options.environment.value = awaited.environment
    awaited = undefined
  })

  const changeVersion = async (next: string, environment?: string) => {
    awaited = undefined
    if (next === options.viewedId() || !(await options.confirmLeave())) return
    if (environment) awaited = { environment, versionId: next }
    const event = new CustomEvent('version-change', { cancelable: true, detail: next })
    options.onChange(event, next)
    if (event.defaultPrevented) return
    options.versionId.value = next
    if (environment) options.environment.value = environment
  }

  const openVersion = async (event: Event, next: string) => {
    if (newTab(event)) return
    if (next === options.viewedId()) return event.preventDefault()
    options.onOpen(event, next)
    if (event.defaultPrevented) return
    event.preventDefault()
    await changeVersion(next)
  }

  const pickVersion = (value: unknown) => {
    if (value === ADD_VERSION || value === undefined || value === null) return
    void openVersion(new CustomEvent('open-version', { cancelable: true }), String(value))
  }

  const pickEnvironment = (value: unknown) => {
    if (value === ADD_ENVIRONMENT || value === undefined || value === null) return
    const name = String(value)
    const served = options.environments().find((entry) => entry.name === name)?.serves
    if (served && served !== options.viewedId()) return void changeVersion(served, name)
    awaited = undefined
    options.environment.value = name
  }

  return { openVersion, pickVersion, pickEnvironment }
}
