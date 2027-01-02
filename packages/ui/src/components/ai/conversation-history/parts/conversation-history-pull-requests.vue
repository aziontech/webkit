<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, useAttrs } from 'vue'

  import ScrollArea from '../../../layout/scroll-area/scroll-area.vue'
  import Link from '../../../navigation/link/link.vue'
  import Popover from '../../../overlay/popover/popover.vue'
  import PopoverContent from '../../../overlay/popover/popover-content/popover-content.vue'
  import PopoverTrigger from '../../../overlay/popover/popover-trigger/popover-trigger.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'
  import {
    formatCount,
    PULL_REQUESTS_TRIGGER_CLASS,
    pullRequestGlyph,
    pullRequestsGlyph
  } from '../lib/pull-requests'
  import type { ConversationHistoryItem, ConversationHistoryPullRequestState } from '../lib/types'

  defineOptions({
    name: 'ConversationHistoryPullRequests',
    inheritAttrs: false
  })

  export interface ConversationHistoryPullRequestsProps {
    /** The conversation whose pull requests the list shows. */
    item: ConversationHistoryItem
    /** Mounts the trigger's tooltip, once the row is hovered or focused. */
    engaged?: boolean
  }

  const props = withDefaults(defineProps<ConversationHistoryPullRequestsProps>(), {
    engaged: false
  })

  const attrs = useAttrs()
  const ctx = useConversationHistoryContext()
  const ConversationHistoryTip = defineAsyncComponent(
    () => import('./conversation-history-tip.vue')
  )
  const open = ref(false)
  const triggerEl = ref<HTMLButtonElement | null>(null)

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'conversation-history-pull-requests'
  })

  const pulls = computed(() => props.item.pullRequests ?? [])
  const countLabel = computed<string>(() =>
    ctx.t('conversationHistory.pullRequestCount', { count: pulls.value.length })
  )
  const triggerLabel = computed<string>(() =>
    ctx.t('conversationHistory.pullRequestCountOf', {
      count: pulls.value.length,
      title: props.item.title
    })
  )
  const count = (value: number): string => formatCount(ctx.locale.value, value)

  const STATE_LABEL = {
    open: 'conversationHistory.pullRequestOpen',
    merged: 'conversationHistory.pullRequestMerged',
    closed: 'conversationHistory.pullRequestClosed'
  } as const
  const stateLabel = (state: ConversationHistoryPullRequestState = 'open'): string =>
    ctx.t(STATE_LABEL[state])

  const TRIGGER_CLASS =
    PULL_REQUESTS_TRIGGER_CLASS +
    ' relative cursor-pointer transition-colors motion-reduce:transition-none focus-ring-offset pointer-fine:group-data-[rich]/item:h-6 ' +
    'hover:bg-(--bg-mask) hover:text-(--text-default) aria-expanded:bg-(--bg-mask) aria-expanded:text-(--text-default)'

  const ROW_CLASS =
    'flex min-w-0 flex-col gap-(--spacing-2xs) rounded-(--shape-control) border-y border-transparent bg-clip-padding forced-colors:border-y-0 px-(--spacing-xs) py-(--spacing-xs) ' +
    'text-start no-underline transition-colors motion-reduce:transition-none focus-ring-inset ' +
    'hover:bg-(--bg-hover) focus-visible:bg-(--bg-hover)'
</script>

<template>
  <Popover
    v-model:open="open"
    side="end"
    align="start"
  >
    <PopoverTrigger>
      <button
        ref="triggerEl"
        type="button"
        :aria-label="triggerLabel"
        :class="TRIGGER_CLASS"
        :data-testid="testId"
      >
        <i
          aria-hidden="true"
          :class="pullRequestsGlyph(pulls)"
          class="leading-none"
        />
        <span
          v-if="pulls.length > 1"
          aria-hidden="true"
          >{{ count(pulls.length) }}</span
        >
        <span
          aria-hidden="true"
          data-slot="touch-target"
          class="absolute inset-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
        />
      </button>
    </PopoverTrigger>
    <PopoverContent
      :aria-label="ctx.t('conversationHistory.pullRequestsOf', { title: item.title })"
      :data-testid="`${testId}__list`"
    >
      <ScrollArea
        fade
        class="max-h-80 p-(--spacing-2xs)"
        :data-testid="`${testId}__scroll`"
      >
        <ul class="m-0 flex list-none flex-col p-0">
          <li
            v-for="pull in pulls"
            :key="`${pull.repository}#${pull.number}`"
            class="flex min-w-0 flex-col"
            :data-testid="`${testId}__item`"
          >
            <component
              :is="pull.href ? Link : 'div'"
              :href="pull.href || undefined"
              :class="ROW_CLASS"
              class="text-(--text-default)"
            >
              <bdi
                dir="auto"
                class="min-w-0 truncate text-label-md [text-align:-webkit-match-parent] [text-align:match-parent]"
                >{{ pull.title }}</bdi
              >
              <span
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
              >
                <span class="flex min-w-0 flex-1 items-center gap-(--spacing-2xs)">
                  <i
                    aria-hidden="true"
                    :data-pr-state="pull.state ?? 'open'"
                    :class="pullRequestGlyph(pull.state)"
                    class="shrink-0 leading-none data-[pr-state=closed]:text-(--danger-mark) data-[pr-state=merged]:text-(--info-mark) data-[pr-state=open]:text-(--success-mark)"
                  />
                  <span class="shrink-0">{{ stateLabel(pull.state) }}</span>
                  <span
                    aria-hidden="true"
                    class="shrink-0"
                    >·</span
                  >
                  <bdi
                    dir="auto"
                    class="min-w-0 truncate"
                    >{{ pull.repository }} #{{ pull.number }}</bdi
                  >
                </span>
                <span
                  v-if="pull.additions !== undefined || pull.deletions !== undefined"
                  dir="ltr"
                  class="flex shrink-0 items-center gap-(--spacing-2xs) text-label-sm tabular-nums"
                  :data-testid="`${testId}__diff`"
                >
                  <span
                    aria-hidden="true"
                    class="flex items-center gap-(--spacing-2xs) text-(--text-default)"
                  >
                    <span
                      class="size-1.5 shrink-0 rounded-full bg-(--success-mark)"
                      data-slot="conversation-history-pull-request-additions-mark"
                    />+{{ count(pull.additions ?? 0) }}</span
                  >
                  <span
                    aria-hidden="true"
                    class="text-(--text-danger)"
                    >−{{ count(pull.deletions ?? 0) }}</span
                  >
                  <span class="sr-only">{{
                    ctx.t('conversationHistory.diffStat', {
                      additions: pull.additions ?? 0,
                      deletions: pull.deletions ?? 0
                    })
                  }}</span>
                </span>
              </span>
            </component>
          </li>
        </ul>
      </ScrollArea>
    </PopoverContent>
  </Popover>
  <ConversationHistoryTip
    v-if="engaged"
    :trigger="() => triggerEl"
    :content="countLabel"
    :disabled="open"
    :test-id="`${testId}__tooltip`"
  />
</template>
