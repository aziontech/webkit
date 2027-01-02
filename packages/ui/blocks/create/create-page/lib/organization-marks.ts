import type { PageCopy } from './page-copy'

/** A mark the organization can take: its colors, start to end. */
export interface OrganizationMark {
  /** Stable key, sent as `mark`. */
  value: string
  /** The color name. */
  label: string
  /** What a screen reader says for the option. */
  ariaLabel: string
  /** The three colors of the gradient. */
  colors: string[]
}

export const organizationMarksOf = (copy: PageCopy): OrganizationMark[] => {
  const mark = (value: string, label: string, colors: string[]): OrganizationMark => ({
    value,
    label,
    ariaLabel: copy.markLabel(label),
    colors
  })

  return [
    mark('orange', copy.markOrange, ['var(--primary)', 'var(--warning)', 'var(--brand-blue)']),
    mark('yellow', copy.markYellow, [
      'var(--warning-border)',
      'var(--warning)',
      'var(--warning-foreground)'
    ]),
    mark('red', copy.markRed, [
      'var(--danger-border)',
      'var(--danger)',
      'var(--danger-foreground)'
    ]),
    mark('green', copy.markGreen, [
      'var(--success-border)',
      'var(--success)',
      'var(--success-foreground)'
    ]),
    mark('blue', copy.markBlue, ['var(--info-border)', 'var(--info)', 'var(--accent)']),
    mark('gray', copy.markGray, [
      'var(--border-strong)',
      'var(--text-muted)',
      'var(--text-default)'
    ])
  ]
}
