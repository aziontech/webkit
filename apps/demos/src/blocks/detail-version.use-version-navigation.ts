import type { Ref } from 'vue'

import { ADD_ENVIRONMENT, ADD_VERSION } from './detail-version.detail-version-states'
import type { VersionDetailEnvironment } from './detail-version.vue'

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
  /** Moves to the environment picked and to the version live there. */
  pickEnvironment: (value: unknown) => void
}

const newTab = (event: Event) =>
  event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)

export function useVersionNavigation(
  options: UseVersionNavigationOptions
): UseVersionNavigationReturn {
  const changeVersion = async (next: string) => {
    if (next === options.viewedId() || !(await options.confirmLeave())) return
    const event = new CustomEvent('version-change', { cancelable: true, detail: next })
    options.onChange(event, next)
    if (!event.defaultPrevented) options.versionId.value = next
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
    options.environment.value = String(value)
    const served = options.environments().find((entry) => entry.name === value)?.serves
    if (served) void changeVersion(served)
  }

  return { openVersion, pickVersion, pickEnvironment }
}
