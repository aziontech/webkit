<script setup lang="ts">
  import { computed, nextTick, onScopeDispose, ref, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import Skeleton from '../../feedback/skeleton/skeleton.vue'
  import Input from '../../input/input/input.vue'
  import { useLogViewerContext } from './composables/use-log-viewer-context'
  import type { LogViewerLineLevel } from './injection-key'

  defineOptions({
    name: 'LogViewerHeader',
    inheritAttrs: false
  })

  defineSlots<{
    start(): unknown
    end(): unknown
    search(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ logViewer: en.logViewer })
  const ctx = useLogViewerContext()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'log-viewer-header')

  const searchEl = ref<InstanceType<typeof Input> | null>(null)

  const focusSearch = (): boolean => {
    searchEl.value?.focus()
    return Boolean(searchEl.value)
  }

  onScopeDispose(ctx.registerHeader(focusSearch))

  const showCopy = computed<boolean>(
    () => ctx.copyable.value && !ctx.loading.value && !ctx.error.value
  )

  const offeredLevels = computed<LogViewerLineLevel[]>(() => {
    const shortcut: LogViewerLineLevel[] = ctx.levelCounts.value.warn > 0 ? ['warn'] : []
    const offered = ctx.levels.value.length ? ctx.levels.value : shortcut
    const active = ctx.level.value
    return active && !offered.includes(active) ? [...offered, active] : offered
  })

  const onLevelClick = async (name: LogViewerLineLevel) => {
    ctx.toggleLevel(name)
    await nextTick()
    if (!offeredLevels.value.includes(name)) focusSearch()
  }

  const ROOT_CLASS =
    'flex shrink-0 flex-col gap-(--spacing-sm) border-b border-(--border-muted) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-sm) pointer-coarse:gap-(--spacing-md) ' +
    'sm:h-(--height-bar-md) sm:flex-row sm:items-center sm:justify-between sm:py-0'

  const START_CLASS =
    '-my-2 flex w-full min-w-0 items-center gap-(--spacing-sm) overflow-x-auto overscroll-x-none py-2 ps-1 -ms-1 pe-1 -me-1 ' +
    '[scrollbar-width:none] sm:w-auto [&::-webkit-scrollbar]:hidden'

  const LEVEL_CLASS =
    'relative inline-flex h-(--height-control-sm) shrink-0 cursor-pointer items-center gap-(--spacing-2xs) whitespace-nowrap rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface) ' +
    'px-(--spacing-xs) text-label-sm text-(--text-muted) transition-colors duration-moderate-01 ease-productive-entrance ' +
    "before:absolute before:inset-0 before:content-[''] hover:border-(--border-strong) hover:text-(--text-default) focus-ring-offset " +
    'disabled:cursor-not-allowed disabled:opacity-60 ' +
    'data-[active]:border-(--border-selected) data-[active]:bg-(--bg-selected) data-[active]:text-(--text-default) ' +
    'motion-reduce:transition-none pointer-coarse:before:-inset-y-2.25'

  const LEVEL_DOT_CLASS =
    'size-2 shrink-0 rounded-full bg-(--text-muted) ' +
    'data-[level=error]:bg-(--danger-mark) data-[level=info]:bg-(--info-mark) data-[level=warn]:bg-(--warning-mark) ' +
    'forced-colors:bg-[CanvasText]'
</script>

<template>
  <header
    v-bind="attrs"
    :data-testid="testId"
    data-slot="log-viewer-header"
    :class="ROOT_CLASS"
  >
    <div
      :data-testid="`${testId}__start`"
      :class="START_CLASS"
    >
      <slot name="start">
        <span
          v-if="ctx.loading.value"
          class="flex h-lh shrink-0 items-center text-label-sm"
        >
          <Skeleton
            width="var(--size-16)"
            height="var(--size-4)"
            :data-testid="`${testId}__line-count-loading`"
          />
        </span>
        <span
          v-else-if="ctx.error.value"
          aria-hidden="true"
          class="block h-lh text-label-sm"
        />
        <span
          v-else
          :data-testid="`${testId}__line-count`"
          class="shrink-0 whitespace-nowrap text-label-sm tabular-nums text-(--text-muted)"
        >
          <bdi>{{ ctx.lineCountLabel.value }}</bdi>
        </span>

        <div
          v-if="offeredLevels.length && !ctx.loading.value && !ctx.error.value"
          role="group"
          :aria-label="t('logViewer.levels')"
          :data-testid="`${testId}__levels`"
          class="flex shrink-0 items-center gap-(--spacing-2xs)"
        >
          <button
            v-for="name in offeredLevels"
            :key="name"
            type="button"
            :data-level="name"
            :data-active="ctx.level.value === name || null"
            :aria-pressed="ctx.level.value === name"
            :aria-label="
              t('logViewer.levelCount', { level: name, count: ctx.levelCounts.value[name] })
            "
            :disabled="ctx.disabled.value"
            :data-testid="`${testId}__level`"
            :class="LEVEL_CLASS"
            @click="onLevelClick(name)"
          >
            <span
              :data-level="name"
              aria-hidden="true"
              :class="LEVEL_DOT_CLASS"
            />
            <span :data-testid="`${testId}__level-name`">{{ name }}</span>
            {{ ' ' }}
            <span
              :data-testid="`${testId}__level-count`"
              class="tabular-nums text-(--text-default)"
              ><bdi>{{ ctx.levelCounts.value[name] }}</bdi></span
            >
          </button>
        </div>
      </slot>
    </div>

    <div
      :data-testid="`${testId}__end`"
      class="flex w-full min-w-0 items-center gap-(--spacing-sm) sm:w-auto sm:shrink-0"
    >
      <slot name="end">
        <slot name="search">
          <Input
            ref="searchEl"
            size="small"
            :model-value="ctx.search.value"
            :placeholder="ctx.searchPlaceholder.value"
            :disabled="ctx.disabled.value || ctx.loading.value || Boolean(ctx.error.value)"
            class="min-w-0 flex-1 sm:w-64 sm:flex-none"
            :aria-label="t('logViewer.search')"
            :data-testid="`${testId}__search`"
            @update:model-value="ctx.setSearch"
          >
            <template #leading>
              <i
                class="az az-search"
                aria-hidden="true"
              />
            </template>
          </Input>
        </slot>
      </slot>
      <CopyButton
        v-if="showCopy"
        :value="ctx.copyText.value"
        variant="outline"
        size="small"
        :aria-label="t('logViewer.copy')"
        :copied-label="t('logViewer.copied')"
        :disabled="!ctx.canCopy.value"
        :data-testid="`${ctx.testId.value}__copy`"
        class="shrink-0"
        @copy="ctx.emitCopy"
      />
    </div>
  </header>
</template>
