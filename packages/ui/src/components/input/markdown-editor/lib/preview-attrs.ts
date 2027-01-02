import type { UseFieldControlReturn } from '../../../../composables/use-field-control'

export interface PreviewAttrs {
  role: 'group'
  id: string
  'aria-label': string | undefined
  'aria-labelledby': string | undefined
  'aria-describedby': string | undefined
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '')

export const previewAttrs = (
  attrs: Record<string, unknown>,
  { field, describedBy }: UseFieldControlReturn,
  id: string,
  ariaLabel: string,
  fallback: string
): PreviewAttrs => {
  const labelledBy = text(attrs['aria-labelledby']) || (ariaLabel ? '' : field?.labelId.value)
  return {
    role: 'group',
    id,
    'aria-label': ariaLabel || (labelledBy ? undefined : fallback),
    'aria-labelledby': labelledBy || undefined,
    'aria-describedby':
      [text(attrs['aria-describedby']), describedBy.value].filter(Boolean).join(' ') || undefined
  }
}
