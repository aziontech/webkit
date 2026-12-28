<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    useAttrs,
    watch
  } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import { useConversationPin } from './composables/use-conversation-pin'
  import type { ConversationLayout } from './injection-key'
  import { ConversationInjectionKey } from './injection-key'
  import { firstMessage, observeHistory } from './lib/conversation-dom'

  defineOptions({
    name: 'Conversation',
    inheritAttrs: false
  })

  export type { ConversationLayout }

  export interface ConversationProps {
    /** Accessible name of the message log. Empty uses the locale catalog (`Conversation`). */
    ariaLabel?: string
    /** `split` puts the user's messages at the inline end (a full chat page); `start` keeps every message at the inline start (a side panel or drawer). */
    layout?: ConversationLayout
    /** Older messages exist above the first one. A Load earlier messages button opens the thread and the log emits `load-more` as the reader scrolls near the top. */
    moreMessages?: boolean
    /** The older messages are loading; the button at the top of the thread shows its spinner and holds further `load-more` requests. */
    loadingMore?: boolean
  }

  const props = withDefaults(defineProps<ConversationProps>(), {
    ariaLabel: '',
    layout: 'split',
    moreMessages: false,
    loadingMore: false
  })

  const emit = defineEmits<{
    /** Older messages are wanted: the Load earlier messages button was pressed, or the top of the thread neared the viewport. */
    'load-more': [event: Event]
  }>()

  const slots = defineSlots<{
    /** The thread: `ChatMessage` items in order, oldest first, plus anything that follows the last response (suggestions, an approval card). */
    default(): unknown
    /** The composer floating over the bottom of the thread, in the reading column: `PromptInput`, with any status, alert or queue above it. The thread scrolls under it behind a fade. */
    composer?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ conversation: en.conversation })
  const { announce: say } = useAnnouncer()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'conversation'
  )

  const viewportEl = ref<HTMLElement | null>(null)
  const contentEl = ref<HTMLElement | null>(null)
  const olderEl = ref<HTMLElement | null>(null)
  const composerEl = ref<HTMLElement | null>(null)
  const latestEl = ref<HTMLElement | null>(null)
  const composerHeight = ref<number>(0)
  const ready = ref<boolean>(false)

  const pinned = ref<boolean>(true)
  const { atEnd, scrollToBottom, onContentResize, watchPrompts, checkPrompts, findAnchor } =
    useConversationPin(viewportEl, contentEl, olderEl, pinned)

  function announce(author: string, text: string): void {
    const body = text.replace(/\s+/g, ' ').trim()
    if (!body) return
    say(t('conversation.announcement', { author, text: body }))
  }

  const showOlder = computed<boolean>(() => props.moreMessages || props.loadingMore)
  let requested = false
  let firstBefore: Element | null = null
  let observer: ResizeObserver | undefined
  let composerObserver: ResizeObserver | undefined
  let watcher: IntersectionObserver | undefined
  const loadedOlder = (): boolean =>
    requested && firstMessage(contentEl.value, olderEl.value) !== firstBefore
  const canStart = (): boolean => !loadedOlder()

  function settle(): void {
    void nextTick(() => {
      ready.value = true
    })
  }

  function hold(): void {
    if (!requested) firstBefore = firstMessage(contentEl.value, olderEl.value)
    requested = true
    ready.value = false
  }

  function onLoadMore(event: Event): void {
    if (!props.moreMessages || props.loadingMore) return
    hold()
    if (!pinned.value) findAnchor()
    emit('load-more', event)
  }

  function swapOlder(now: HTMLElement | null, was?: HTMLElement | null): void {
    if (was) watcher?.unobserve(was)
    if (now) watcher?.observe(now)
  }

  function onResize(): void {
    checkPrompts(canStart())
    onContentResize()
    if (props.loadingMore || !loadedOlder()) return
    requested = false
    settle()
    say(t('conversation.moreLoaded'))
    if (olderEl.value) swapOlder(olderEl.value, olderEl.value)
  }

  function onNear(entries: IntersectionObserverEntry[]): void {
    if (entries.some((entry) => entry.isIntersecting) && !requested)
      onLoadMore(new Event('load-more'))
  }

  watch(
    () => props.loadingMore,
    (now, was) => {
      if (now) {
        hold()
        say(t('conversation.loadingMore'))
        return
      }
      if (was) settle()
    }
  )

  const showLatest = computed<boolean>(() => !pinned.value && !atEnd.value)

  function releaseFocus(shown: boolean, from: HTMLElement | null): void {
    if (shown || !from?.contains(document.activeElement)) return
    void nextTick(() => viewportEl.value?.focus({ preventScroll: true }))
  }

  watch(showOlder, (now) => releaseFocus(now, olderEl.value))
  watch(showLatest, (now) => releaseFocus(now, latestEl.value))

  watch(olderEl, swapOlder, { flush: 'post' })

  function measureComposer(): void {
    composerHeight.value = composerEl.value?.offsetHeight ?? 0
    void nextTick(onContentResize)
  }

  watch(
    composerEl,
    (now, was) => {
      if (was) composerObserver?.unobserve(was)
      if (now) composerObserver?.observe(now)
      if (!composerObserver || !now) measureComposer()
    },
    { flush: 'post' }
  )

  onMounted(() => {
    measureComposer()
    if (typeof ResizeObserver !== 'undefined') {
      composerObserver = new ResizeObserver(measureComposer)
      if (composerEl.value) composerObserver.observe(composerEl.value)
    }
    ready.value = true
    watchPrompts(canStart)
    ;[watcher, observer] = observeHistory(
      viewportEl.value,
      contentEl.value,
      olderEl.value,
      onNear,
      onResize
    )
    if (!observer) scrollToBottom()
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    watcher?.disconnect()
    composerObserver?.disconnect()
  })

  provide(ConversationInjectionKey, {
    alignment: computed(() => props.layout),
    ready,
    announce,
    viewportEl
  })

  const VIEWPORT_CLASS =
    'isolate min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] scroll-pt-[var(--conversation-scroll-top,var(--spacing-md))] ' +
    'focus-ring-inset'

  const CONTENT_CLASS =
    'mx-auto flex min-h-full w-full transition-none max-w-[calc(var(--container-2xl)+2*var(--spacing-md))] flex-col gap-(--spacing-lg) px-(--spacing-md) pt-(--spacing-md) ' +
    'pb-[calc(var(--conversation-runway,0rem)+var(--conversation-composer-height,var(--spacing-md)))]'

  const COMPOSER_CLASS =
    'pointer-events-none absolute inset-x-0 bottom-0 z-1 bg-[linear-gradient(to_top,var(--conversation-composer-fade,var(--bg-canvas))_60%,transparent)] pt-(--spacing-lg)'

  const SCROLL_CLASS =
    'pointer-events-auto rounded-full border-(--border-default) bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)]! shadow-(--shadow-md) backdrop-blur-md'

  const COMPOSER_INNER_CLASS =
    'pointer-events-auto mx-auto flex w-full max-w-[calc(var(--container-2xl)+2*var(--spacing-md))] flex-col ' +
    'gap-(--spacing-xs) px-(--spacing-md) pb-[max(var(--spacing-md),env(safe-area-inset-bottom))]'

  defineExpose({ scrollToBottom })
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="conversation"
    :data-layout="layout"
    :data-pinned="pinned || null"
    :data-loading-more="loadingMore || null"
    :style="
      slots.composer ? { '--conversation-composer-height': `${composerHeight}px` } : undefined
    "
    class="relative isolate flex max-h-dvh min-h-0 w-full flex-1 flex-col"
  >
    <div
      ref="viewportEl"
      role="log"
      aria-live="off"
      tabindex="0"
      :aria-label="ariaLabel || t('conversation.label')"
      :aria-busy="loadingMore || undefined"
      :data-testid="`${testId}__viewport`"
      :class="VIEWPORT_CLASS"
    >
      <div
        ref="contentEl"
        :class="CONTENT_CLASS"
      >
        <div
          v-if="showOlder"
          ref="olderEl"
          class="flex justify-center"
          :data-testid="`${testId}__older`"
        >
          <Button
            variant="ghost"
            size="small"
            icon="az az-arrow-up"
            :label="loadingMore ? t('conversation.loadingMore') : t('conversation.loadMore')"
            :loading="loadingMore"
            :data-testid="`${testId}__load-more`"
            @click="onLoadMore"
          />
        </div>
        <slot />
      </div>
    </div>
    <div
      v-if="slots.composer"
      ref="composerEl"
      :data-testid="`${testId}__composer`"
      :class="COMPOSER_CLASS"
    >
      <div :class="COMPOSER_INNER_CLASS">
        <slot name="composer" />
      </div>
    </div>
    <Transition
      enter-active-class="transition duration-moderate-02 ease-expressive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 scale-96 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 scale-96 opacity-0"
    >
      <div
        v-if="showLatest"
        ref="latestEl"
        class="pointer-events-none absolute inset-x-0 bottom-[calc(var(--conversation-composer-height,0rem)+var(--spacing-sm))] z-1 flex justify-center"
      >
        <Button
          icon="az az-arrow-down"
          variant="outline"
          size="small"
          :label="t('conversation.scrollToLatest')"
          :class="SCROLL_CLASS"
          :data-testid="`${testId}__scroll-to-latest`"
          @click="scrollToBottom(true)"
        />
      </div>
    </Transition>
  </div>
</template>
