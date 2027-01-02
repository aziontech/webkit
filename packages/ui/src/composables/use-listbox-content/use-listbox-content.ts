import {
  type MaybeRefOrGetter,
  nextTick,
  onMounted,
  onScopeDispose,
  type Ref,
  toValue,
  watch
} from 'vue'

import { tabbableIn } from '../../utils/tabbable'
import { useOverlayLayer } from '../use-overlay-layer'
import {
  activeElement,
  createTypeahead,
  enabledOptions,
  focusOnOpen,
  isTypeaheadKey,
  type ListboxLazy,
  outsidePress,
  stepIndex,
  wrapsPastMounted
} from './lib/option-focus'

export type ListboxFocusIntent = '' | 'first' | 'last' | `type:${string}`

export interface UseListboxContentOptions {
  /** The floating panel element. */
  root: Ref<globalThis.HTMLElement | null>
  /** The lazy option renderer, revealed before keyboard moves that need every option. */
  lazy: Readonly<Ref<ListboxLazy | null>>
  open: MaybeRefOrGetter<boolean>
  setOpen: (value: boolean) => void
  triggerEl: Ref<globalThis.HTMLElement | null>
  /** Where focus lands when the list opens; the trigger writes it, the content clears it. */
  pendingFocus: Ref<ListboxFocusIntent>
  /** Fields inside the panel whose keystrokes are text, not typeahead. */
  textFieldSelector: string
  /** Element that takes focus back on close and on Tab; defaults to the trigger. */
  focusTarget?: Readonly<Ref<globalThis.HTMLElement | null>>
  /** Tab past the last control of the panel returns to the focus target instead of moving on, for a typed field. */
  holdTab?: MaybeRefOrGetter<boolean>
  /** Leaves focus where it is on open unless a first or last intent asks for an option. */
  keepFocusOnOpen?: MaybeRefOrGetter<boolean>
  /** Whether an option is selected, so opening mounts every option when the selected one is not mounted yet. */
  filled?: MaybeRefOrGetter<boolean>
}

export interface UseListboxContentReturn {
  onKeydown: (event: globalThis.KeyboardEvent) => void
  /** Moves focus among the visible options: ArrowDown, ArrowUp, Home or End. */
  navigate: (key: string) => void
  /** Moves focus to the first control outside the list; false when the panel has none. */
  enterPanel: () => boolean
}

const NAVIGATION_KEYS = new Set(['ArrowDown', 'ArrowUp', 'Home', 'End'])

const controlsOutsideList = (root: globalThis.HTMLElement) =>
  tabbableIn(root).filter((el) => !el.closest('[role="listbox"]'))

function focusOutsideList(root: globalThis.HTMLElement | null) {
  const first = root ? controlsOutsideList(root)[0] : undefined
  first?.focus()
  return Boolean(first)
}

function documentPress(onPress: (event: globalThis.PointerEvent) => void, isOpen: () => boolean) {
  let disposed = false
  const stop = () => globalThis.document?.removeEventListener('pointerdown', onPress, true)
  onScopeDispose(() => {
    disposed = true
    stop()
  })
  return {
    listen: () => {
      if (!disposed && isOpen()) document.addEventListener('pointerdown', onPress, true)
    },
    stop
  }
}

function tabStaysInPanel(event: globalThis.KeyboardEvent, root: globalThis.HTMLElement | null) {
  const from = event.target
  if (event.key !== 'Tab' || !root || !(from instanceof globalThis.Node)) return false
  const side = event.shiftKey
    ? globalThis.Node.DOCUMENT_POSITION_PRECEDING
    : globalThis.Node.DOCUMENT_POSITION_FOLLOWING
  const stops = controlsOutsideList(root).filter(
    (el) => el !== from && Boolean(from.compareDocumentPosition(el) & side)
  )
  const next = event.shiftKey ? stops.at(-1) : stops[0]
  if (!next) return false
  event.preventDefault()
  next.focus()
  return true
}

function listboxKeydown(
  event: globalThis.KeyboardEvent,
  close: (refocus: boolean) => void,
  holdTab: boolean | undefined,
  typeahead: (key: string) => boolean,
  navigate: (key: string) => void,
  root: globalThis.HTMLElement | null
): void {
  const key = event.key
  if (tabStaysInPanel(event, root)) return
  if (key === 'Escape' || key === 'Tab') {
    if (key === 'Escape' || event.shiftKey || holdTab) event.preventDefault()
    return close(key === 'Tab')
  }
  if (isTypeaheadKey(event)) {
    if (typeahead(key)) event.preventDefault()
    return
  }
  if (!NAVIGATION_KEYS.has(key)) return
  event.preventDefault()
  navigate(key)
}

export function useListboxContent(options: UseListboxContentOptions): UseListboxContentReturn {
  const { root, lazy, setOpen, triggerEl, pendingFocus } = options
  const isOpen = () => toValue(options.open)
  const focusBack = () => (options.focusTarget?.value ?? triggerEl.value)?.focus()

  useOverlayLayer(() => isOpen(), { element: root })

  const moveFocus = (key: string, withActions = true) => {
    const list = enabledOptions(root.value, withActions)
    if (list.length === 0) return
    const active = activeElement()
    list[stepIndex(key, active ? list.indexOf(active) : -1, list.length)]?.focus()
  }

  const typeahead = createTypeahead(root, lazy, options.textFieldSelector)

  const navigate = (key: string) => {
    if (lazy.value?.hasHidden() && (lazy.value.hasGap?.() || wrapsPastMounted(key, root.value))) {
      lazy.value.revealAll()
      void nextTick(() => moveFocus(key))
      return
    }
    moveFocus(key)
  }

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) focusBack()
  }

  const onKeydown = (event: globalThis.KeyboardEvent) =>
    listboxKeydown(event, close, toValue(options.holdTab), typeahead, navigate, root.value)

  const press = documentPress(outsidePress(root, triggerEl, isOpen, setOpen), isOpen)

  watch(
    () => isOpen(),
    async (next) => {
      if (next) {
        await nextTick()
        await focusOnOpen(
          root.value,
          pendingFocus,
          toValue(options.keepFocusOnOpen),
          lazy.value,
          (key) => moveFocus(key, false),
          typeahead,
          toValue(options.filled)
        )
        press.listen()
      } else {
        const hadFocus = !!root.value?.contains(document.activeElement)
        press.stop()
        if (hadFocus) {
          await nextTick()
          focusBack()
        }
      }
    }
  )

  onMounted(press.listen)

  return { onKeydown, navigate, enterPanel: () => focusOutsideList(root.value) }
}
