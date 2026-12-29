export const MIRROR_CLASS = 'rtl:-scale-x-100'

export const DIRECTIONAL_ICONS: ReadonlySet<string> = new Set([
  'az-chevron-left',
  'az-chevron-right',
  'az-circle-chevron-left',
  'az-circle-chevron-right',
  'az-chevrons-left',
  'az-chevrons-right',
  'az-arrow-left',
  'az-arrow-right',
  'az-arrow-left-to-line',
  'az-arrow-right-to-line',
  'az-circle-arrow-left',
  'az-circle-arrow-right',
  'az-arrow-down-left',
  'az-arrow-down-right',
  'az-arrow-up-left',
  'az-arrow-up-right',
  'az-caret-left',
  'az-caret-right',
  'az-delete-left',
  'az-forward',
  'az-panel-left',
  'az-panel-left-close',
  'az-panel-left-open',
  'az-panel-right',
  'az-log-in',
  'az-log-out',
  'az-reply',
  'az-send',
  'az-undo'
])

const DIRECTIONAL_TOKEN =
  /(?:^|\s)az-(?:(?:circle-(?:chevron|arrow)|chevrons?|arrow(?:-down|-up)?|caret)-(?:left|right)(?:-to-line)?|panel-(?:left(?:-close|-open)?|right)|delete-left|forward|log-(?:in|out)|reply|send|undo)(?=\s|$)/

export function isDirectionalIcon(icon?: string | null): boolean {
  return Boolean(icon && DIRECTIONAL_TOKEN.test(icon))
}

export function directionalIconClass(icon?: string | null): string {
  return isDirectionalIcon(icon) ? MIRROR_CLASS : ''
}
