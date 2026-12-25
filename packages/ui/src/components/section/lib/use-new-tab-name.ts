import { useTranslate } from '../../../composables/use-translate'
import * as en from '../../../locales/en'

/** A section button or link that may open a new tab. */
export interface NewTabTarget {
  label?: string
  target?: string
}

export function useNewTabName(): (action: NewTabTarget | null | undefined) => string | undefined {
  const { t } = useTranslate({ common: en.common })
  return (action) =>
    action?.target === '_blank' && action.label
      ? `${action.label} ${t('common.newTab')}`
      : undefined
}
