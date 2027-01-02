import { intlLocale } from '../../../../composables/use-translate'
import type { ToastAction, ToastEntry } from '../composables/use-toast-store'

export const progressOf = (entry: ToastEntry): number =>
  Math.min(100, Math.max(0, entry.progress ?? 0))

export const percentLabel = (entry: ToastEntry, lang: string | undefined): string =>
  new Intl.NumberFormat(intlLocale(lang ?? '') || undefined, {
    style: 'percent',
    maximumFractionDigits: 0
  }).format(progressOf(entry) / 100)

export const actionsOf = (entry: ToastEntry): ToastAction[] =>
  (entry.actions?.length ? entry.actions : entry.action ? [entry.action] : []).slice(0, 2)
