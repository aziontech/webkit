import type { Ref } from 'vue'

import { type ComboboxRow, optionLabel } from '../lib/combobox-rows'
import type { ComboboxOption } from '../types'

type CommitEvent = MouseEvent | KeyboardEvent | FocusEvent

export interface UseComboboxCommitReturn {
  commitRow: (event: CommitEvent, row: ComboboxRow) => void
  commitText: (event: CommitEvent) => void
  restore: () => void
  reset: () => void
}

export function useComboboxCommit(
  model: Ref<string>,
  text: Readonly<Ref<string>>,
  typing: Readonly<Ref<boolean>>,
  setText: (value: string, isTyping: boolean) => void,
  props: { allowCustom: boolean },
  exactMatch: (value: string) => ComboboxOption | undefined,
  displayOf: (value: string) => string,
  close: () => void,
  onCreate: (event: CommitEvent, value: string) => void
): UseComboboxCommitReturn {
  const setModel = (value: string) => {
    if (value !== model.value) model.value = value
  }

  const commitOption = (option: ComboboxOption) => {
    if (option.disabled) return
    setText(optionLabel(option), false)
    setModel(option.value)
    close()
  }

  const commitCustom = (event: CommitEvent, value: string) => {
    setText(value, false)
    if (value !== model.value) {
      setModel(value)
      onCreate(event, value)
    }
    close()
  }

  const commitRow = (event: CommitEvent, row: ComboboxRow) => {
    if (row.kind === 'option') commitOption(row.option)
    else commitCustom(event, row.value)
  }

  const restore = () => {
    setText(displayOf(model.value), false)
  }

  const reset = () => {
    setText('', false)
    setModel('')
  }

  const commitText = (event: CommitEvent) => {
    if (!typing.value) return
    const value = text.value.trim()
    if (!value) return reset()
    const match = exactMatch(value)
    if (match && !match.disabled) commitOption(match)
    else if (props.allowCustom && !match) commitCustom(event, value)
    else restore()
  }

  return { commitRow, commitText, restore, reset }
}
