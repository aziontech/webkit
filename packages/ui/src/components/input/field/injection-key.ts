import type { ComputedRef, InjectionKey } from 'vue'

export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive'

export type FieldPartType = 'description' | 'error' | 'label' | 'required' | 'title'

export interface FieldContext {
  /** Id the wrapped control renders and FieldLabel targets with `for`. */
  controlId: string
  /** Space-separated ids of the mounted FieldDescription and FieldError parts. */
  describedBy: ComputedRef<string | undefined>
  /** Id of the mounted FieldLabel; a popup the control opens, such as a listbox, is labelled by it. */
  labelId: ComputedRef<string | undefined>
  /** Ids of the mounted FieldTitle parts; a choice-card control is labelled by them. */
  labelledBy: ComputedRef<string | undefined>
  /** Whether the field is invalid; the control sets aria-invalid. */
  invalid: ComputedRef<boolean>
  /** Whether the field is disabled; the control disables itself. */
  disabled: ComputedRef<boolean>
  /** Whether the field's value can never be edited here; FieldDescription shows the lock glyph. */
  readonly?: ComputedRef<boolean>
  /** Whether the field is required; FieldLabel shows the marker and the control sets required. */
  required: ComputedRef<boolean>
  /** Id FieldLabel gives its hidden Required text. */
  requiredId?: string
  /** `requiredId` while the field is required and a FieldLabel renders the hidden Required text; a control whose role cannot take aria-required adds it to its description. */
  requiredTextId?: ComputedRef<string | undefined>
  /** Whether a FieldError is mounted; FieldDescription then keeps its neutral tone. */
  hasError: ComputedRef<boolean>
  /** Registers a description, error, label, required text or title id; returns the function that unregisters it. */
  register: (kind: FieldPartType, id: string) => () => void
}

export const FieldInjectionKey: InjectionKey<FieldContext | null> = Symbol('Field')

export type FieldSetPartType = 'legend' | 'description' | 'error'

export interface FieldSetContext {
  /** Id of the mounted FieldLegend; a radio group in the set with no other name is labelled by it. */
  labelledBy: ComputedRef<string | undefined>
  /** Ids of the FieldDescription and FieldError parts mounted in the set outside any Field. */
  describedBy: ComputedRef<string | undefined>
  /** Registers a legend, description or error id; returns the function that unregisters it. */
  register: (kind: FieldSetPartType, id: string) => () => void
  /** Whether the set folds its FieldGroup behind a disclosure button in its FieldLegend. */
  collapsible: ComputedRef<boolean>
  /** Whether a collapsible set shows its FieldGroup. */
  open: ComputedRef<boolean>
  /** Opens or closes a collapsible set. */
  toggle: () => void
  /** Id of the folded FieldGroup, which the legend button controls. */
  panelId: string
  /** Claims the folded panel for the first FieldGroup of the set; returns whether this group is it. */
  claimPanel: () => boolean
}

export const FieldSetInjectionKey: InjectionKey<FieldSetContext | null> = Symbol('FieldSet')
