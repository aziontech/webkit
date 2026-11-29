/** One suggestion of the Combobox. */
export type ComboboxOption = {
  /** The committed value; also matched by the typed text. */
  value: string
  /** Text shown instead of the value. */
  label?: string
  /** Muted text at the end of the row. */
  description?: string
  /** Title of the group the option sits under. */
  group?: string
  /** Shown but not selectable. */
  disabled?: boolean
}

/** Size token, as `Input`: 28 / 32 / 40 px. */
export type ComboboxSize = 'small' | 'medium' | 'large'

/** Renders the option slot of one row: the option, whether it is highlighted and whether it is the value. */
export type ComboboxOptionRender = (scope: {
  option: ComboboxOption
  active: boolean
  selected: boolean
}) => unknown
