import type { CodeEditorMonacoEditor } from '../monaco'

/** The Field wiring the plain textarea carries, applied to Monaco's input as well. */
export interface MonacoA11y {
  id?: string
  describedBy: string
  invalid: boolean
  disabled: boolean
  keyShortcuts: string
}

/** Where the caret and the scroll stood, and whether the editor held focus. */
export interface EditorPlace {
  focused: boolean
  offset?: number
  position?: { lineNumber: number; column: number } | null
  scrollTop?: number
}

const inputOf = (editor: CodeEditorMonacoEditor | null): HTMLElement | null =>
  editor?.getDomNode?.()?.querySelector<HTMLElement>('textarea, [role="textbox"]') ?? null

const setOrRemove = (el: HTMLElement, name: string, value: string | null): void => {
  if (value === null || value === '') el.removeAttribute(name)
  else el.setAttribute(name, value)
}

export function applyMonacoA11y(editor: CodeEditorMonacoEditor | null, a11y: MonacoA11y): void {
  const input = inputOf(editor)
  if (!input) return
  if (a11y.id) input.id = a11y.id
  setOrRemove(input, 'aria-describedby', a11y.describedBy)
  setOrRemove(input, 'aria-invalid', a11y.invalid ? 'true' : null)
  setOrRemove(input, 'aria-keyshortcuts', a11y.keyShortcuts)
  input.tabIndex = a11y.disabled ? -1 : 0
}

export function plainPlace(root: HTMLElement | null, id: string | undefined): EditorPlace {
  const active = globalThis.document?.activeElement
  const focused =
    active instanceof HTMLTextAreaElement &&
    Boolean(root?.contains(active)) &&
    (!id || active.id === id)
  return focused ? { focused, offset: active.selectionStart } : { focused: false }
}

export function monacoPlace(
  root: HTMLElement | null,
  editor: CodeEditorMonacoEditor | null
): EditorPlace {
  const active = globalThis.document?.activeElement
  return {
    focused: Boolean(active && root?.contains(active)),
    position: editor?.getPosition?.() ?? null,
    scrollTop: editor?.getScrollTop?.()
  }
}

export function restorePlace(editor: CodeEditorMonacoEditor | null, place: EditorPlace): void {
  if (!editor) return
  const position =
    place.position ??
    (place.offset === undefined ? null : (editor.getModel()?.getPositionAt?.(place.offset) ?? null))
  if (position) editor.setPosition(position)
  if (place.scrollTop !== undefined) editor.setScrollTop?.(place.scrollTop)
  if (place.focused) editor.focus()
}
