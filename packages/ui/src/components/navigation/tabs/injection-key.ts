import type { InjectionKey, Ref } from 'vue'

import type { EnterFrom } from '../../../composables/use-enter-from'

export type TabsValue = string | number

export interface TabsTabRegistration {
  value: TabsValue
  disabled: boolean
  el: Ref<HTMLElement | null>
}

export interface TabsContext {
  testId: string
  baseId: string
  value: Ref<TabsValue | null>
  /** The one tab in the tab order: the selected tab, or the first enabled tab when the selected one is disabled. */
  tabStop: Readonly<Ref<TabsValue | null>>
  /** The edge the active panel's content enters from: `end` after a later tab, `start` after an earlier one, null on first paint. */
  enterFrom: Readonly<Ref<EnterFrom | null>>
  setValue: (next: TabsValue | null) => void
  registerTab: (registration: TabsTabRegistration) => void
  /** Hands a registered tab's element over once mounted, so the order follows the document. */
  attachTab: (value: TabsValue, el: HTMLElement | null) => void
  unregisterTab: (value: TabsValue) => void
  /** Registered tabs in document order. */
  tabs: Readonly<Ref<readonly TabsTabRegistration[]>>
  focusTab: (value: TabsValue) => void
  onListKeydown: (event: globalThis.KeyboardEvent) => void
  tabId: (value: TabsValue) => string
  panelId: (value: TabsValue) => string
  panels: Ref<TabsValue[]>
  registerPanel: (value: TabsValue) => void
  unregisterPanel: (value: TabsValue) => void
}

export const TabsInjectionKey: InjectionKey<TabsContext> = Symbol('Tabs')
