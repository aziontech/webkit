import type { ComputedRef, CSSProperties, InjectionKey } from 'vue'

import type { Align } from '../../../composables/use-placement'
import type {
  NavigationMenuItemValue,
  UseNavigationMenuRootReturn
} from './composables/use-navigation-menu-root'

export interface NavigationMenuRootContext extends UseNavigationMenuRootReturn {
  activeKey: ComputedRef<string>
}

export interface NavigationMenuItemContext {
  itemValue: ComputedRef<NavigationMenuItemValue>
  open: ComputedRef<boolean>
  active: ComputedRef<boolean>
  contentId: string
  triggerId: string
}

export interface NavigationMenuListHighlightContext {
  setTarget: (element: HTMLElement | null) => void
  setCurrent: (element: HTMLElement) => void
  releaseCurrent: (element: HTMLElement) => void
  onTargetPointerleave: (event: PointerEvent, element: HTMLElement | null) => void
}

export interface NavigationMenuPositionerContext {
  arrowStyles: ComputedRef<CSSProperties>
  setArrowEl: (element: HTMLElement | null) => void
  resolvedSide: ComputedRef<'top' | 'bottom' | 'start' | 'end'>
  resolvedAlign: ComputedRef<Align>
}

export const NavigationMenuInjectionKey: InjectionKey<NavigationMenuRootContext> =
  Symbol('NavigationMenu')
export const NavigationMenuItemInjectionKey: InjectionKey<NavigationMenuItemContext> =
  Symbol('NavigationMenuItem')
export const NavigationMenuListHighlightInjectionKey: InjectionKey<NavigationMenuListHighlightContext> =
  Symbol('NavigationMenuListHighlight')
export const NavigationMenuPositionerInjectionKey: InjectionKey<NavigationMenuPositionerContext> =
  Symbol('NavigationMenuPositioner')
