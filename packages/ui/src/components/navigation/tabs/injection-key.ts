import type { InjectionKey, Ref } from 'vue'

import type { TabsSlideDirection } from './presets/transitions'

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
  /** Last horizontal slide direction when the active tab changed. */
  slideDirection: Ref<TabsSlideDirection>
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
