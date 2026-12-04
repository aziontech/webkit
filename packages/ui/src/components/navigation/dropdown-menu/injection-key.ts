import { type InjectionKey, type Ref } from 'vue'

import type { UseItemRegistryReturn } from '../../../composables/use-item-registry'
import type { MenuContext, MenuOptionValue } from '../../../composables/use-menu-root'
import type { Severity } from '../../../utils/severity'

/** Side of the trigger the panel opens on; `start` and `end` follow the text direction. */
export type DropdownMenuSide = 'top' | 'bottom' | 'start' | 'end'

/** Alignment of the panel along the trigger edge. */
export type DropdownMenuAlign = 'start' | 'center' | 'end'

export type DropdownMenuItemValue = MenuOptionValue

/** Item role of an option: a plain action, an on/off setting, or one choice of a group. */
export type DropdownMenuItemType = 'default' | 'checkbox' | 'radio'

/** Colour meaning of an option: `danger` marks a destructive action such as Delete. */
export type DropdownMenuItemSeverity = Extract<Severity, 'neutral' | 'danger'>

/** Where a link item opens. */
export type DropdownMenuItemTarget = '_self' | '_blank'

/** One entry of the `items` prop, rendered as a `DropdownMenu.Item`. */
export interface DropdownMenuItemData {
  /** Identifier emitted on the root select event when the item is activated. */
  value: DropdownMenuItemValue
  /** Text of the row. */
  label: string
  /** Icon class drawn before the label, such as az az-copy. */
  icon?: string
  /** Secondary line under the label. */
  description?: string
  /** Destination URL; the row renders as a link that still emits select. */
  href?: string
  /** Where the link opens. */
  target?: DropdownMenuItemTarget
  /** Keyboard shortcut drawn as a key hint, such as mod+P. */
  command?: string
  /** Colour meaning of the row. */
  severity?: DropdownMenuItemSeverity
  /** Shown but not selectable. */
  disabled?: boolean
  /** Why the item is disabled, read as its description. */
  disabledReason?: string
  /** Label of the group the item sits under. */
  group?: string
}

export type DropdownMenuContext = MenuContext

/** State one sub-menu shares between its trigger row and its panel. */
export interface DropdownMenuSubContext {
  /** Stable sub-menu id, also the value of the parent level's active sub-menu. */
  id: string
  /** Element id of the sub-trigger row. */
  triggerId: string
  /** Element id of the sub-panel menu. */
  contentId: string
  /** Whether this sub-menu is open. */
  isOpen: Readonly<Ref<boolean>>
  /** Opens or closes this sub-menu; `focusFirst` moves focus into it once it renders. */
  setOpen: (value: boolean, focusFirst?: boolean) => void
  /** Whether the panel should focus its first item when it opens. */
  focusOnOpen: Ref<boolean>
  /** The sub-trigger row element, the panel's anchor and focus-return target. */
  triggerEl: Ref<globalThis.HTMLElement | null>
  /** Menu level of the panel that holds the sub-trigger. */
  parent: MenuContext
}

/**
 * Provided by a group (and a sub-menu panel) to the parts inside it: returns whether the group's
 * element is rendered, so its items render in place. While the panel is closed a group keeps its
 * items mounted without markup, so their `command` shortcuts stay live like ungrouped ones.
 */
export const DropdownMenuGroupInjectionKey: InjectionKey<() => boolean> =
  Symbol('DropdownMenuGroup')

export const DropdownMenuItemsInjectionKey: InjectionKey<UseItemRegistryReturn | null> =
  Symbol('DropdownMenuItems')

export const DropdownMenuInjectionKey: InjectionKey<DropdownMenuContext> = Symbol('DropdownMenu')

export const DropdownMenuSubInjectionKey: InjectionKey<DropdownMenuSubContext> =
  Symbol('DropdownMenuSub')
