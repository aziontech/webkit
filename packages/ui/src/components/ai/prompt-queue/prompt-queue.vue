<script setup lang="ts">
  import { computed, nextTick, onMounted, onScopeDispose, ref, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'

  defineOptions({
    name: 'PromptQueue',
    inheritAttrs: false
  })

  export interface PromptQueueItem {
    /** The queued message id, returned in `remove`. */
    id: string
    /** The message text; the text parts joined when the message is multimodal. */
    text: string
    /** Number of non-text parts (images, audio, video, documents), shown when above zero; missing means 0. */
    attachmentCount?: number
  }

  export interface PromptQueueProps {
    /** The waiting messages, in the order they will be sent. */
    items?: PromptQueueItem[]
    /** Accessible name of the list. Empty uses the locale catalog (`Queued messages`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<PromptQueueProps>(), {
    items: () => [],
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** The reader removed a waiting message by pointer or keyboard; cancel it by id. */
    remove: [event: MouseEvent, item: PromptQueueItem]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ promptQueue: en.promptQueue })
  const { announce, prepare } = useAnnouncer()
  const baseId = useId()

  const listEl = ref<HTMLOListElement | null>(null)
  const textEls = new Map<string, HTMLElement>()
  const clamped = ref<string[]>([])
  const expanded = ref<string[]>([])
  const settling = ref<string[]>([])

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'prompt-queue'
  )

  onMounted(prepare)

  watch(
    () => props.items.map((item) => item.id),
    async (next, previous) => {
      if (next.length !== previous.length) {
        announce(
          next.length > 0 ? t('promptQueue.title', { count: next.length }) : t('promptQueue.empty')
        )
      }

      const list = listEl.value
      const removeSelector = `[data-testid="${testId.value}__remove"]`
      const buttons = list ? Array.from(list.querySelectorAll<HTMLElement>(removeSelector)) : []
      const active = document.activeElement
      const focusedIndex = buttons.findIndex((button) => button === active)
      if (focusedIndex < 0) return

      const focused = buttons[focusedIndex]
      await nextTick()
      if (focused.isConnected || next.length === 0 || !listEl.value) return

      const remaining = listEl.value.querySelectorAll<HTMLElement>(removeSelector)
      remaining[Math.min(focusedIndex, remaining.length - 1)]?.focus()
    },
    { flush: 'pre' }
  )

  function textId(index: number): string {
    return `${baseId}-text-${index}`
  }

  function setTextEl(id: string, element: unknown): void {
    if (element instanceof HTMLElement) textEls.set(id, element)
    else textEls.delete(id)
  }

  function measure(): void {
    clamped.value = props.items
      .filter((item) => {
        const element = textEls.get(item.id)
        return (
          element !== undefined &&
          element.clientHeight > 0 &&
          element.scrollHeight > element.clientHeight + 1
        )
      })
      .map((item) => item.id)
  }

  function isOpen(id: string): boolean {
    return expanded.value.includes(id)
  }

  function isCollapsible(id: string): boolean {
    return isOpen(id) || clamped.value.includes(id)
  }

  function isClamped(id: string): boolean {
    return !isOpen(id) && !settling.value.includes(id)
  }

  function animates(id: string): boolean {
    const frameEl = textEls.get(id)?.parentElement
    if (!frameEl || typeof getComputedStyle !== 'function') return false
    const style = getComputedStyle(frameEl)
    return (
      style.transitionProperty !== 'none' &&
      style.transitionDuration.split(',').some((duration) => parseFloat(duration) > 0)
    )
  }

  function onToggle(id: string): void {
    if (isOpen(id)) {
      expanded.value = expanded.value.filter((entry) => entry !== id)
      if (!clamped.value.includes(id)) clamped.value = [...clamped.value, id]
      if (animates(id)) settling.value = [...settling.value, id]
      return
    }
    expanded.value = [...expanded.value, id]
  }

  function onSettled(event: TransitionEvent, id: string): void {
    if (event.target !== event.currentTarget || event.propertyName !== 'grid-template-rows') return
    settling.value = settling.value.filter((entry) => entry !== id)
    void nextTick(measure)
  }

  let observer: ResizeObserver | undefined
  let frame = 0
  watch(
    listEl,
    (element) => {
      observer?.disconnect()
      if (!element) return
      observer ??= new ResizeObserver(() => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(measure)
      })
      observer.observe(element)
    },
    { flush: 'post' }
  )
  onScopeDispose(() => {
    if (frame) cancelAnimationFrame(frame)
    observer?.disconnect()
  })
  watch(
    () => props.items.map((item) => `${item.id}:${item.text}`),
    () => {
      expanded.value = expanded.value.filter((id) => props.items.some((item) => item.id === id))
      settling.value = settling.value.filter((id) => props.items.some((item) => item.id === id))
      measure()
    },
    { flush: 'post' }
  )

  function onRemove(event: MouseEvent, item: PromptQueueItem): void {
    emit('remove', event, item)
  }

  const BOX_CLASS =
    'flex flex-col gap-(--spacing-2xs) rounded-(--shape-card) border border-(--border-default) p-(--spacing-xs) ' +
    'bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] backdrop-blur-md'

  const RAIL_CLASS = 'flex w-5 shrink-0 flex-col items-center'

  const TEXT_FRAME_CLASS =
    'group/text grid transition-all duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=closed]:grid-rows-[0fr] data-[state=closed]:ease-productive-exit data-[state=open]:grid-rows-[1fr]'

  const TEXT_CLASS =
    'min-h-0 overflow-hidden wrap-anywhere text-start text-body-sm text-(--text-default) ' +
    'group-data-[state]/text:min-h-[2lh] data-[clamp]:line-clamp-2'

  const TOGGLE_CLASS =
    'relative inline-flex min-h-6 w-fit items-center gap-(--spacing-2xs) self-start rounded-(--shape-control) text-label-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none hover:text-(--text-default) focus-ring'

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="prompt-queue"
    :data-empty="items.length === 0 || null"
    class="flex flex-col"
  >
    <div
      v-if="items.length"
      :class="BOX_CLASS"
    >
      <p
        class="flex min-h-7 items-center gap-(--spacing-xs) text-label-sm text-(--text-muted)"
        :data-testid="`${testId}__title`"
      >
        <span
          class="flex w-5 shrink-0 justify-center"
          aria-hidden="true"
        >
          <i class="az az-clock" />
        </span>
        {{ t('promptQueue.title', { count: items.length }) }}
      </p>
      <ol
        ref="listEl"
        :aria-label="ariaLabel || t('promptQueue.label')"
        class="m-0 flex list-none flex-col p-0"
        :data-testid="`${testId}__list`"
      >
        <li
          v-for="(item, index) in items"
          :key="item.id"
          :data-testid="`${testId}__item`"
          class="group/item flex min-w-0 gap-x-(--spacing-xs)"
        >
          <span
            aria-hidden="true"
            :class="RAIL_CLASS"
          >
            <span
              :data-testid="`${testId}__marker`"
              class="flex h-7 items-center justify-center"
            >
              <span class="size-2 rounded-full border border-(--text-muted)" />
            </span>
            <span class="w-px flex-1 bg-(--border-default) group-last/item:hidden" />
          </span>
          <div
            class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs) pt-1 group-not-last/item:pb-(--spacing-sm)"
          >
            <div
              :data-state="
                isCollapsible(item.id) ? (isOpen(item.id) ? 'open' : 'closed') : undefined
              "
              :class="TEXT_FRAME_CLASS"
              @transitionend="(event: TransitionEvent) => onSettled(event, item.id)"
            >
              <span
                :id="textId(index)"
                :ref="(element) => setTextEl(item.id, element)"
                dir="auto"
                :data-state="isOpen(item.id) ? 'open' : 'closed'"
                :data-clamp="isClamped(item.id) || null"
                :data-testid="`${testId}__text`"
                :class="TEXT_CLASS"
              >
                {{ item.text }}
              </span>
            </div>
            <button
              v-if="isCollapsible(item.id)"
              type="button"
              :aria-expanded="isOpen(item.id) ? 'true' : 'false'"
              :aria-controls="textId(index)"
              :data-testid="`${testId}__toggle`"
              :class="TOGGLE_CLASS"
              @click="onToggle(item.id)"
            >
              <span
                class="flex size-4 shrink-0 items-center justify-center"
                aria-hidden="true"
              >
                <i
                  :data-state="isOpen(item.id) ? 'open' : 'closed'"
                  :class="CHEVRON_CLASS"
                />
              </span>
              {{ isOpen(item.id) ? t('promptQueue.showLess') : t('promptQueue.showMore') }}
              <span
                aria-hidden="true"
                data-slot="touch-target"
                class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
              />
            </button>
            <span
              v-if="(item.attachmentCount ?? 0) > 0"
              class="inline-flex items-center gap-(--spacing-2xs) text-label-sm text-(--text-muted)"
              :data-testid="`${testId}__attachments`"
            >
              <i
                class="az az-paperclip"
                aria-hidden="true"
              />
              {{ t('promptQueue.attachments', { count: item.attachmentCount ?? 0 }) }}
            </span>
          </div>
          <IconButton
            icon="az az-x"
            variant="outline"
            size="small"
            class="shrink-0 self-start"
            :aria-label="t('promptQueue.remove')"
            :aria-describedby="textId(index)"
            :data-testid="`${testId}__remove`"
            @click="(event: MouseEvent) => onRemove(event, item)"
          />
        </li>
      </ol>
    </div>
  </div>
</template>
