import type { Ref } from 'vue'

import { withoutReference } from '../lib/references'
import { restoreFocus } from '../lib/restore-focus'
import type { PromptInputFile, PromptInputReference } from '../types'

export interface UsePromptInputRemovalOptions {
  attachmentsEl: Readonly<Ref<HTMLElement | null>>
  model: Ref<string>
  files: Ref<PromptInputFile[]>
  references: Ref<PromptInputReference[]>
  rejection: Ref<string>
  focus: () => void
}

export interface UsePromptInputRemovalReturn {
  removeFile: (index: number) => void
  removeReference: (reference: PromptInputReference) => void
}

export function usePromptInputRemoval(
  options: UsePromptInputRemovalOptions
): UsePromptInputRemovalReturn {
  const { attachmentsEl, model, files, references, rejection, focus } = options

  function removeFile(index: number): void {
    files.value = files.value.filter((_item, position) => position !== index)
    rejection.value = ''
    restoreFocus(attachmentsEl.value, focus)
  }

  function removeReference(reference: PromptInputReference): void {
    model.value = withoutReference(model.value, reference, references.value)
    references.value = references.value.filter((item) => item !== reference)
    restoreFocus(attachmentsEl.value, focus)
  }

  return { removeFile, removeReference }
}
