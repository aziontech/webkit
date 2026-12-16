<script setup lang="ts">
  import {
    computed,
    defineAsyncComponent,
    type FunctionalComponent,
    nextTick,
    ref,
    useAttrs,
    useId
  } from 'vue'

  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Tag from '../../../content/tag/tag.vue'
  import Spinner from '../../../feedback/spinner/spinner.vue'
  import { useConversationHistoryContext } from '../composables/use-conversation-history-context'
  import { timeOf } from '../composables/use-conversation-history-projects'
  import { compactAge } from '../lib/compact-age'
  import { formatCount, PULL_REQUESTS_TRIGGER_CLASS, pullRequestsGlyph } from '../lib/pull-requests'
  import {
    ACTIONS_CLASS,
    BUTTON_CLASS,
    DESCRIPTION_CLASS,
    ITEM_CLASS,
    META_CLASS,
    PULLS_CLASS
  } from '../lib/row-classes'
  import { rowDescribedBy } from '../lib/row-described-by'
  import { rowMenuPlaceholder, rowPullRequestsPlaceholder } from '../lib/row-placeholders'
  import { isTruncated } from '../lib/truncated-title'
  import type { ConversationHistoryItem } from '../lib/types'
  import ConversationHistoryRename from './conversation-history-rename.vue'

  defineOptions({
    name: 'ConversationHistoryRow',
    inheritAttrs: false
  })

  export interface ConversationHistoryRowProps {
    /** The conversation the row shows. */
    item: ConversationHistoryItem
  }

  const props = defineProps<ConversationHistoryRowProps>()

  const attrs = useAttrs()
  const uid = useId()
  const ctx = useConversationHistoryContext()
  const ConversationHistoryTip = defineAsyncComponent(
    () => import('./conversation-history-tip.vue')
  )

  const RowMenu = defineAsyncComponent({
    loader: () => import('./conversation-history-row-menu.vue'),
    loadingComponent: rowMenuPlaceholder(() =>
      ctx.t('conversationHistory.moreActions', { title: props.item.title })
    ),
    delay: 0
  })

  const RowPullRequests = defineAsyncComponent({
    loader: () => import('./conversation-history-pull-requests.vue'),
    loadingComponent: rowPullRequestsPlaceholder(
      () => pulls.value,
      () => pullCount.value
    ),
    delay: 0
  })

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'conversation-history-row'
  })

  const buttonEl = ref<HTMLButtonElement | null>(null)
  const titleEl = ref<HTMLElement | null>(null)
  const actionsEl = ref<HTMLElement | null>(null)
  const engaged = ref(false)
  const menuReady = ref(false)
  const truncated = ref(false)
  const active = computed<boolean>(() => ctx.active.value === props.item.id)
  const renaming = computed<boolean>(() => ctx.renamingId.value === props.item.id)
  const hasMenu = computed<boolean>(() => ctx.itemActions.value.length > 0)
  const pinnable = computed<boolean>(() => ctx.itemActions.value.includes('pin'))
  const deletable = computed<boolean>(() => ctx.removable.value && !hasMenu.value)
  const pulls = computed(() => props.item.pullRequests ?? [])
  const pullCount = computed<string>(() => formatCount(ctx.locale.value, pulls.value.length))
  const customActions = (): boolean => Boolean(ctx.slots['item-actions'])
  const actionCount = computed<number>(
    () => Number(pinnable.value) + Number(hasMenu.value || deletable.value)
  )
  const actionsKey = (): string | null =>
    customActions() ? 'custom' : actionCount.value ? String(actionCount.value) : null
  const rich = (): boolean =>
    !ctx.slots['item'] && Boolean(props.item.description || props.item.branch || pulls.value.length)
  const twoLines = (): boolean => rich() || Boolean(props.item.description || props.item.branch)
  const age = computed<string>(() => {
    if (!ctx.showTime.value) return ''
    const text = compactAge(timeOf(props.item), ctx.now.value, ctx.locale.value)
    return text ?? ctx.t('conversationHistory.justNow')
  })
  const datetime = computed<string>(() => new Date(timeOf(props.item)).toISOString())
  const hasMeta = (): boolean =>
    Boolean(ctx.slots['item-meta']) ||
    Boolean(age.value || props.item.locked) ||
    props.item.status === 'running' ||
    props.item.status === 'error' ||
    pulls.value.length > 0
  const describedBy = (): string | undefined =>
    rowDescribedBy(uid, {
      item: props.item,
      own: !ctx.slots['item'],
      metaSlot: Boolean(ctx.slots['item-meta']),
      age: Boolean(age.value)
    })

  const Outlet: FunctionalComponent<{
    name: 'item' | 'item-meta' | 'item-actions'
  }> = (outlet) => ctx.slots[outlet.name]?.({ item: props.item })

  const engage = () => {
    engaged.value = true
    truncated.value = isTruncated(titleEl.value)
  }
  const actionEl = (part: string) => (): HTMLElement | null =>
    actionsEl.value?.querySelector<HTMLElement>(`[data-testid="${testId.value}__${part}"]`) ?? null

  const onRenameComplete = (refocus: boolean) => {
    ctx.startRename(null)
    if (refocus) nextTick(() => buttonEl.value?.focus())
  }
</script>

<template>
  <ConversationHistoryRename
    v-if="renaming"
    v-bind="$attrs"
    :item="item"
    :data-testid="`${testId}__rename`"
    @complete="onRenameComplete"
  />
  <li
    v-else
    v-bind="$attrs"
    :data-active="active || null"
    :data-actions="actionsKey()"
    :data-rich="rich() || null"
    :data-testid="testId"
    :class="ITEM_CLASS"
    @pointerenter="engage"
    @focusin.capture="engage"
  >
    <button
      ref="buttonEl"
      type="button"
      data-slot="conversation-history-item"
      :data-key="item.id"
      :data-active="active || null"
      :data-description="twoLines() || null"
      :data-rich="rich() || null"
      :aria-current="active ? 'page' : undefined"
      :aria-labelledby="ctx.slots['item'] ? `${uid}-content` : `${uid}-title`"
      :aria-describedby="describedBy()"
      :class="BUTTON_CLASS"
      @click="ctx.select(item.id)"
    >
      <span
        :id="`${uid}-content`"
        class="flex min-w-0 flex-1 flex-col in-data-[rich]:contents"
      >
        <Outlet
          v-if="ctx.slots['item']"
          name="item"
        />
        <template v-else>
          <span
            class="flex min-w-0 items-center gap-(--spacing-xs) in-data-[rich]:col-start-1 in-data-[rich]:row-start-1 pointer-coarse:in-data-[rich]:col-span-2"
          >
            <Tag
              v-if="item.tag"
              :id="`${uid}-tag`"
              :label="item.tag"
              :severity="item.tagSeverity ?? 'neutral'"
              :icon="item.tagIcon ?? ''"
              size="small"
              class="shrink-0"
              :data-testid="`${testId}__tag`"
            />
            <bdi
              ref="titleEl"
              :id="`${uid}-title`"
              dir="auto"
              class="min-w-0 flex-1 truncate"
              >{{ item.title }}</bdi
            >
          </span>
          <span
            v-if="rich()"
            :class="DESCRIPTION_CLASS"
            :data-testid="`${testId}__description`"
          >
            <template v-if="item.branch">
              <i
                aria-hidden="true"
                class="az az-git-branch shrink-0 leading-none"
                :data-testid="`${testId}__branch`"
              />
              <span
                :id="`${uid}-branch-label`"
                class="sr-only"
                >{{ ctx.t('conversationHistory.branch') }}</span
              >
              <bdi
                :id="`${uid}-branch`"
                dir="auto"
                class="min-w-0 shrink truncate"
                >{{ item.branch }}</bdi
              >
            </template>
            <span
              v-if="item.branch && item.description"
              aria-hidden="true"
              class="shrink-0"
              >·</span
            >
            <bdi
              v-if="item.description"
              :id="`${uid}-description`"
              dir="auto"
              class="min-w-0 flex-1 truncate"
              >{{ item.description }}</bdi
            >
            <span
              v-if="pulls.length"
              aria-hidden="true"
              class="invisible ms-auto max-h-0 overflow-hidden pointer-coarse:hidden"
              :class="PULL_REQUESTS_TRIGGER_CLASS"
            >
              <i :class="pullRequestsGlyph(pulls)" />
              <span v-if="pulls.length > 1">{{ pullCount }}</span>
            </span>
          </span>
        </template>
      </span>
      <span
        v-if="hasMeta()"
        :id="`${uid}-meta`"
        :class="META_CLASS"
        :data-testid="`${testId}__meta`"
      >
        <Outlet
          v-if="ctx.slots['item-meta']"
          name="item-meta"
        />
        <template v-else>
          <template v-if="item.locked">
            <i
              class="az az-lock leading-none"
              aria-hidden="true"
            />
            <span
              :id="`${uid}-locked`"
              class="sr-only"
              >{{ ctx.t('conversationHistory.locked') }}</span
            >
          </template>
          <template v-if="item.status === 'running'">
            <Spinner
              class="size-3"
              :data-testid="`${testId}__running`"
            />
            <span
              :id="`${uid}-status`"
              class="sr-only"
              >{{ ctx.t('conversationHistory.working') }}</span
            >
          </template>
          <template v-else-if="item.status === 'error'">
            <i
              class="az az-circle-alert leading-none text-(--text-danger)"
              aria-hidden="true"
              :data-testid="`${testId}__error`"
            />
            <span
              :id="`${uid}-status`"
              class="sr-only"
              >{{ ctx.t('conversationHistory.failed') }}</span
            >
          </template>
          <time
            v-if="age"
            :id="`${uid}-age`"
            :datetime="datetime"
            class="tabular-nums"
            >{{ age }}</time
          >
        </template>
        <span
          v-if="pulls.length"
          aria-hidden="true"
          class="invisible max-h-0 overflow-hidden pointer-fine:in-data-[rich]:hidden"
          :class="PULL_REQUESTS_TRIGGER_CLASS"
        >
          <i :class="pullRequestsGlyph(pulls)" />
          <span v-if="pulls.length > 1">{{ pullCount }}</span>
        </span>
      </span>
    </button>
    <div
      v-if="pulls.length"
      :class="PULLS_CLASS"
    >
      <RowPullRequests
        :item="item"
        :engaged="engaged"
        :data-testid="`${testId}__pull-requests`"
      />
    </div>
    <div
      v-if="customActions()"
      ref="actionsEl"
      :class="ACTIONS_CLASS"
      :data-testid="`${testId}__actions`"
    >
      <Outlet name="item-actions" />
    </div>
    <div
      v-else-if="actionCount"
      ref="actionsEl"
      :class="ACTIONS_CLASS"
    >
      <IconButton
        v-if="pinnable"
        icon="az az-pin"
        :ariaLabel="
          ctx.t(item.pinned ? 'conversationHistory.unpinTitle' : 'conversationHistory.pinTitle', {
            title: item.title
          })
        "
        variant="ghost"
        size="small"
        class="pointer-coarse:hidden"
        :data-testid="`${testId}__pin`"
        @click="(event: MouseEvent) => ctx.act(event, 'pin', item)"
      />
      <RowMenu
        v-if="hasMenu"
        :item="item"
        :data-testid="`${testId}__more`"
        @ready="menuReady = true"
      />
      <IconButton
        key="remove"
        v-else-if="deletable"
        icon="az az-trash"
        :ariaLabel="ctx.t('conversationHistory.delete', { title: item.title })"
        variant="ghost"
        size="small"
        :data-testid="`${testId}__remove`"
        @click="(event: MouseEvent) => ctx.remove(event, item.id, null)"
      />
    </div>
    <template v-if="engaged">
      <ConversationHistoryTip
        v-if="!ctx.slots['item']"
        :trigger="() => buttonEl"
        :content="item.title"
        :disabled="!truncated"
        :test-id="`${testId}__title-tooltip`"
      />
      <template v-if="!customActions()">
        <ConversationHistoryTip
          key="pin"
          v-if="pinnable"
          :trigger="actionEl('pin')"
          :content="ctx.t(item.pinned ? 'conversationHistory.unpin' : 'conversationHistory.pin')"
          :test-id="`${testId}__pin-tooltip`"
        />
        <ConversationHistoryTip
          key="more"
          v-if="hasMenu"
          :trigger="() => (menuReady ? actionEl('more')() : null)"
          :content="ctx.t('conversationHistory.more')"
          :test-id="`${testId}__more-tooltip`"
        />
        <ConversationHistoryTip
          key="remove"
          v-else-if="deletable"
          :trigger="actionEl('remove')"
          :content="ctx.t('conversationHistory.remove')"
          :test-id="`${testId}__remove-tooltip`"
        />
      </template>
    </template>
  </li>
</template>
