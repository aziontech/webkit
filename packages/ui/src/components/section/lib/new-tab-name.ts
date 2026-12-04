import { useTranslate } from '../../../composables/use-translate'
import * as en from '../../../locales/en'

/** A section button or link that may open a new tab. */
export interface NewTabTarget {
  label?: string
  target?: string
}

/**
 * Names a section's new-tab buttons (DECISIONS A5-F14-1: `Button` stays unchanged, so the blocks
 * name them): returns the label followed by the locale's "(opens in a new tab)" when `target` is
 * `_blank`, and `undefined` otherwise, so the visible label stays the accessible name.
 */
export function useNewTabName(): (action: NewTabTarget | null | undefined) => string | undefined {
  const { t } = useTranslate({ common: en.common })
  return (action) =>
    action?.target === '_blank' && action.label
      ? `${action.label} ${t('common.newTab')}`
      : undefined
}
