<script setup lang="ts">
  import { computed, ref, useAttrs, useId, useSlots, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useLazyChunks } from '../../../composables/use-lazy-chunks'
  import { useLocale } from '../../../composables/use-locale/use-locale'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import OutcomeIcon from '../outcome-icon/outcome-icon.vue'
  import Progress from '../progress/progress.vue'
  import { useUploadClearance } from './composables/use-upload-clearance'
  import { useUploadFocus } from './composables/use-upload-focus'

  defineOptions({ name: 'UploadProgress', inheritAttrs: false })

  export type UploadProgressOperation = 'upload' | 'move' | 'delete'

  export type UploadProgressStatus = 'pending' | 'running' | 'success' | 'error' | 'canceled'

  export interface UploadProgressItem {
    id: string
    name: string
    size?: number
    progress?: number
    status: UploadProgressStatus
    error?: string
  }

  export interface UploadProgressProps {
    /** The files in the transfer, in order, with their state and progress. */
    items?: UploadProgressItem[]
    /** What the transfer does; picks the header wording and the glyph. */
    operation?: UploadProgressOperation
    /** Overrides the header text. Empty builds it from the operation and the counts. */
    title?: string
    /** Fixes the card to the inline-end bottom corner of the viewport; false renders it in the flow. */
    floating?: boolean
    /** Shows Cancel on running and waiting files and Cancel all in the footer. */
    cancelable?: boolean
  }

  const props = withDefaults(defineProps<UploadProgressProps>(), {
    items: () => [],
    operation: 'upload',
    title: '',
    floating: true,
    cancelable: true
  })

  const emit = defineEmits<{
    /** Cancel on one file (its `id`) or Cancel all (no `id`). The parent stops the transfer. */
    cancel: [event: MouseEvent, id?: string]
    /** Try again on one failed file (its `id`) or Try failed again (no `id`). */
    retry: [event: MouseEvent, id?: string]
    /** Close was pressed; offered only once every file has finished. */
    close: [event: MouseEvent]
  }>()

  /** Shows the file list; false hides it. While unbound the card starts open. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  defineSlots<{
    /** Buttons for the finished transfer beside Close (for example `Open folder`). Shown when done. */
    actions(): unknown
  }>()

  const attrs = useAttrs()
  const slots = useSlots()
  const { t, formatFileSize, formatNumber } = useLocale({ uploadProgress: en.uploadProgress })
  const listId = useId()
  const titleId = useId()

  const rootEl = ref<HTMLElement | null>(null)
  const toggleEl = ref<InstanceType<typeof IconButton> | null>(null)
  useUploadFocus(rootEl, toggleEl)
  useUploadClearance(rootEl, () => props.floating)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'upload-progress'
  )
  const rootAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const isFinished = (item: UploadProgressItem): boolean =>
    item.status === 'success' || item.status === 'error' || item.status === 'canceled'

  const total = computed<number>(() => props.items.length)
  const finished = computed<number>(() => props.items.filter(isFinished).length)
  const succeeded = computed<number>(
    () => props.items.filter((item) => item.status === 'success').length
  )
  const failed = computed<number>(
    () => props.items.filter((item) => item.status === 'error').length
  )

  const status = computed<'running' | 'success' | 'error' | 'canceled'>(() => {
    if (total.value === 0 || finished.value < total.value) return 'running'
    if (failed.value > 0) return 'error'
    return succeeded.value > 0 ? 'success' : 'canceled'
  })

  const progressOf = (item: UploadProgressItem): number =>
    Math.min(100, Math.max(0, item.progress ?? 0)) || 0

  const OUTCOME_SEVERITY = { success: 'success', error: 'danger', canceled: 'neutral' } as const

  const percent = computed<number>(() => {
    if (!total.value) return 0
    const sum = props.items.reduce(
      (acc, item) => acc + (item.status !== 'error' && isFinished(item) ? 100 : progressOf(item)),
      0
    )
    return Math.round(sum / total.value)
  })

  const RUNNING_KEY = { upload: 'uploading', move: 'moving', delete: 'deleting' } as const
  const DONE_KEY = { upload: 'uploaded', move: 'moved', delete: 'deleted' } as const
  const GLYPH = {
    upload: 'az az-upload',
    move: 'az az-arrow-right-left',
    delete: 'az az-trash'
  } as const

  const heading = computed<string>(() => {
    if (props.title) return props.title
    if (status.value === 'running') {
      return t(`uploadProgress.${RUNNING_KEY[props.operation]}`, {
        done: finished.value,
        count: total.value
      })
    }
    if (status.value === 'canceled') return t('uploadProgress.canceled')
    const outcome = t(`uploadProgress.${DONE_KEY[props.operation]}`, { count: succeeded.value })
    return failed.value
      ? t('uploadProgress.outcomeWithFailures', {
          outcome,
          failures: t('uploadProgress.failed', { count: failed.value })
        })
      : outcome
  })

  const { announce } = useAnnouncer()
  watch(heading, (text) => announce(text))

  const percentText = computed<string>(() =>
    formatNumber(percent.value / 100, { style: 'percent' })
  )

  const rowStatusText = (item: UploadProgressItem): string => {
    if (item.status === 'pending') return t('uploadProgress.queued')
    if (item.status === 'success') return t('uploadProgress.done')
    if (item.status === 'canceled') return t('uploadProgress.canceled')
    if (item.status === 'running' && typeof item.progress === 'number') {
      return formatNumber(progressOf(item) / 100, { style: 'percent' })
    }
    if (item.status === 'running') return t('uploadProgress.processing')
    return ''
  }

  const { split, observe } = useLazyChunks({ rowHeight: 56 })
  const chunks = computed(() => split(props.items))

  const isCollapsed = computed<boolean>(() => open.value === false)

  const toggleList = () => {
    open.value = isCollapsed.value
  }

  const showActions = () => status.value !== 'running' && Boolean(slots['actions'])

  const ROOT_CLASS =
    'group/up z-40 flex w-full flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface-raised) p-(--spacing-md) shadow-(--shadow-sm) ' +
    'animate-fade-in transition-transform duration-moderate-02 ease-productive-entrance motion-reduce:animate-none motion-reduce:transition-none ' +
    'data-[floating]:fixed data-[floating]:w-auto data-[floating]:inset-x-(--spacing-md) data-[floating]:bottom-(--spacing-md) ' +
    'sm:data-[floating]:inset-x-auto sm:data-[floating]:end-(--spacing-md) sm:data-[floating]:w-(--container-xs)'
</script>

<template>
  <section
    ref="rootEl"
    data-slot="upload-progress"
    v-bind="rootAttrs"
    :aria-label="t('uploadProgress.label')"
    :data-testid="testId"
    :data-status="status"
    :data-state="isCollapsed ? 'closed' : 'open'"
    :data-floating="floating || null"
    :class="ROOT_CLASS"
  >
    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
      <OutcomeIcon
        v-if="status !== 'running'"
        :severity="OUTCOME_SEVERITY[status]"
        :aria-label="status === 'canceled' ? t('uploadProgress.canceled') : undefined"
        size="medium"
        animated
      />
      <i
        v-else
        :class="GLYPH[operation]"
        class="shrink-0 text-body-md text-(--text-muted)"
        aria-hidden="true"
      />
      <p
        :id="titleId"
        :data-testid="`${testId}__title`"
        class="m-0 min-w-0 flex-1 truncate text-label-md text-(--text-default)"
      >
        {{ heading }}
      </p>
      <span
        v-if="status === 'running'"
        class="shrink-0 text-label-sm text-(--text-muted)"
        ><bdi>{{ percentText }}</bdi></span
      >
      <IconButton
        ref="toggleEl"
        :icon="isCollapsed ? 'az az-chevron-up' : 'az az-chevron-down'"
        variant="ghost"
        size="small"
        :aria-label="isCollapsed ? t('uploadProgress.expand') : t('uploadProgress.collapse')"
        :aria-expanded="isCollapsed ? 'false' : 'true'"
        :aria-controls="listId"
        :data-testid="`${testId}__toggle`"
        @click="toggleList"
      />
      <IconButton
        v-if="status !== 'running'"
        icon="az az-x"
        variant="ghost"
        size="small"
        :aria-label="t('uploadProgress.close')"
        :data-testid="`${testId}__close`"
        @click="emit('close', $event)"
      />
    </div>

    <Progress
      v-if="status === 'running'"
      :value="percent"
      size="small"
      variant="rounded"
      :aria-labelledby="titleId"
    />

    <ul
      v-show="!isCollapsed"
      :id="listId"
      role="list"
      :data-testid="`${testId}__list`"
      class="m-0 flex max-h-(--container-3xs) list-none flex-col gap-(--spacing-sm) overflow-y-auto p-0"
    >
      <template
        v-for="chunk in chunks"
        :key="chunk.index"
      >
        <li
          v-if="!chunk.mounted"
          :ref="(el) => observe(el, chunk.index)"
          :data-chunk="chunk.index"
          aria-hidden="true"
          class="shrink-0"
          :style="{ height: `${chunk.estimatedHeight}px` }"
        />
        <template v-else>
          <li
            v-for="item in chunk.items"
            :key="item.id"
            :data-status="item.status"
            :data-testid="`${testId}__row`"
            class="flex min-w-0 flex-col gap-(--spacing-2xs)"
          >
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <div class="flex min-w-0 flex-1 flex-col">
                <span
                  class="truncate text-label-sm text-(--text-default)"
                  :title="item.name"
                  ><bdi>{{ item.name }}</bdi></span
                >
                <span
                  v-if="item.status === 'error'"
                  class="flex items-center gap-(--spacing-2xs) text-label-sm text-(--text-danger)"
                >
                  <i
                    class="az az-circle-x shrink-0 text-(--danger-mark)"
                    aria-hidden="true"
                  />
                  <span class="min-w-0">{{ item.error || t('uploadProgress.itemFailed') }}</span>
                </span>
                <span
                  v-else
                  class="truncate text-body-xs text-(--text-muted)"
                  ><bdi>{{
                    [
                      typeof item.size === 'number' ? formatFileSize(item.size) : '',
                      rowStatusText(item)
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  }}</bdi></span
                >
              </div>
              <IconButton
                key="icon-button-2"
                v-if="cancelable && (item.status === 'pending' || item.status === 'running')"
                icon="az az-x"
                variant="ghost"
                size="small"
                :aria-label="t('uploadProgress.cancelItem', { name: item.name })"
                :data-testid="`${testId}__cancel`"
                @click="emit('cancel', $event, item.id)"
              />
              <IconButton
                key="icon-button-3"
                v-else-if="item.status === 'error'"
                icon="az az-refresh"
                variant="ghost"
                size="small"
                :aria-label="t('uploadProgress.retryItem', { name: item.name })"
                :data-testid="`${testId}__retry`"
                @click="emit('retry', $event, item.id)"
              />
              <span
                v-else-if="item.status === 'success'"
                class="inline-flex size-7 shrink-0 items-center justify-center text-button-md text-(--text-muted)"
                aria-hidden="true"
              >
                <i class="az az-check leading-none" />
              </span>
            </div>
            <Progress
              v-if="item.status === 'running'"
              :value="progressOf(item)"
              :indeterminate="typeof item.progress !== 'number'"
              size="small"
              variant="rounded"
              :aria-label="t('uploadProgress.itemProgress', { name: item.name })"
            />
          </li>
        </template>
      </template>
    </ul>

    <div
      v-if="(status === 'running' && cancelable) || status === 'error' || showActions()"
      class="flex flex-wrap items-center justify-end gap-(--spacing-xs)"
    >
      <Button
        v-if="status === 'running' && cancelable"
        :label="t('uploadProgress.cancelAll')"
        variant="outline"
        size="small"
        :data-testid="`${testId}__cancel-all`"
        @click="emit('cancel', $event)"
      />
      <Button
        key="button-2"
        v-if="status === 'error'"
        :label="t('uploadProgress.retryFailed')"
        icon="az az-refresh"
        variant="outline"
        size="small"
        :data-testid="`${testId}__retry-failed`"
        @click="emit('retry', $event)"
      />
      <slot
        v-if="status !== 'running'"
        name="actions"
      />
    </div>
  </section>
</template>
