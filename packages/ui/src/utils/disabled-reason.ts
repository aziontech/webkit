export interface DisabledReasonAttrs {
  /** Keeps the native control enabled so it stays focusable. */
  disabled: false
  /** Tells assistive technology the control is unavailable. */
  'aria-disabled': true
  /** The reason, shown on hover and read as the control's description. */
  title: string
}

export function disabledReasonAttrs(disabled: boolean, reason: string): DisabledReasonAttrs | null {
  return disabled && reason ? { disabled: false, 'aria-disabled': true, title: reason } : null
}
