import type { FormCopy } from '../form-copy'

export interface ProfileGroupProps {
  /** Locks the group's controls while the profile saves. */
  saving: boolean
  /** Copy that replaces the English defaults, key by key. */
  labels?: Partial<FormCopy>
}
