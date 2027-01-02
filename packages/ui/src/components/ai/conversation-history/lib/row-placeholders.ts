import { h } from 'vue'

import IconButton from '../../../action/icon-button/icon-button.vue'
import { PULL_REQUESTS_TRIGGER_CLASS, pullRequestsGlyph } from './pull-requests'
import type { ConversationHistoryPullRequest } from './types'

export const rowMenuPlaceholder = (label: () => string) => ({
  inheritAttrs: false,
  render: () =>
    h(IconButton, {
      icon: 'az az-ellipsis',
      ariaLabel: label(),
      variant: 'ghost',
      size: 'small',
      disabled: true
    })
})

export const rowPullRequestsPlaceholder = (
  pulls: () => readonly ConversationHistoryPullRequest[],
  count: () => string
) => ({
  inheritAttrs: false,
  render: () =>
    h('span', { class: PULL_REQUESTS_TRIGGER_CLASS, 'aria-hidden': 'true' }, [
      h('i', { class: `${pullRequestsGlyph(pulls())} leading-none` }),
      pulls().length > 1 ? h('span', count()) : null
    ])
})
