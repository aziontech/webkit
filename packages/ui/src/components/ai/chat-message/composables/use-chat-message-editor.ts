import { useEventListener } from '@vueuse/core'
import { computed, type ComputedRef, nextTick, type Ref, ref, watch } from 'vue'

import { isTransientLayerOpen } from '../../../../composables/use-overlay-layer/lib/overlay-stack'
import { contentText } from '../lib/content-text'

export interface UseChatMessageEditorOptions {
  editing: Ref<boolean>
  editable: () => boolean
  bodyEl: Ref<HTMLElement | null>
  editorEl: Ref<{ focus?: () => void } | null>
  editorWrapEl: Ref<HTMLElement | null>
  emitEdit: (event: MouseEvent | KeyboardEvent, text: string) => void
}

export interface UseChatMessageEditorReturn {
  draft: Ref<string>
  isEditing: ComputedRef<boolean>
  closeEditor: () => Promise<void>
  onEditorSubmit: (event: MouseEvent | KeyboardEvent, payload: { value: string }) => void
}

export function useChatMessageEditor({
  editing,
  editable,
  bodyEl,
  editorEl,
  editorWrapEl,
  emitEdit
}: UseChatMessageEditorOptions): UseChatMessageEditorReturn {
  const text = ref<string>('')
  const draft = computed<string>({
    get: () => text.value,
    set: (value) => (text.value = value)
  })
  const wanted = computed<boolean>(() => editing.value && editable())
  const seeded = ref<boolean>(false)
  const isEditing = computed<boolean>(() => wanted.value && seeded.value)
  let returnFocus: HTMLElement | null = null

  watch([wanted, bodyEl], ([now, body]) => {
    if (!now) seeded.value = false
    if (!now || !body || seeded.value) return
    text.value = contentText(body)
    const active = globalThis.document?.activeElement
    returnFocus = active instanceof HTMLElement && active !== document.body ? active : null
    seeded.value = true
  })

  watch(
    editorEl,
    (editor) => {
      if (isEditing.value) editor?.focus?.()
    },
    { flush: 'post' }
  )

  async function closeEditor(): Promise<void> {
    editing.value = false
    await nextTick()
    if (returnFocus?.isConnected) returnFocus.focus()
    returnFocus = null
  }

  function onEditorSubmit(event: MouseEvent | KeyboardEvent, payload: { value: string }): void {
    text.value = payload.value
    const next = text.value.trim()
    if (!next) return
    emitEdit(event, next)
    void closeEditor()
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
    if (isTransientLayerOpen()) return
    event.preventDefault()
    void closeEditor()
  }

  useEventListener(editorWrapEl, 'keydown', onKeydown)

  return { draft, isEditing, closeEditor, onEditorSubmit }
}
