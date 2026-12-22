import { intlLocale } from '../../../../composables/use-translate'
import type { ConversationHistoryPullRequest, ConversationHistoryPullRequestState } from './types'

export const PULL_REQUESTS_TRIGGER_CLASS =
  'inline-flex h-(--height-control-sm) shrink-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) px-(--spacing-2xs) text-label-sm tabular-nums text-(--text-muted)'

const GLYPHS: Record<ConversationHistoryPullRequestState, string> = {
  open: 'az az-git-pull-request',
  merged: 'az az-git-merge',
  closed: 'az az-git-pull-request-closed'
}

const counts = new Map<string, Intl.NumberFormat>()

export function formatCount(locale: string, value: number): string {
  let format = counts.get(locale)
  if (!format) {
    format = new Intl.NumberFormat(intlLocale(locale))
    counts.set(locale, format)
  }
  return format.format(value)
}

export const pullRequestGlyph = (state: ConversationHistoryPullRequestState = 'open'): string =>
  GLYPHS[state]

export function pullRequestsGlyph(pulls: readonly ConversationHistoryPullRequest[]): string {
  const first = pulls[0]?.state ?? 'open'
  return pulls.every((pull) => (pull.state ?? 'open') === first)
    ? pullRequestGlyph(first)
    : pullRequestGlyph('open')
}
