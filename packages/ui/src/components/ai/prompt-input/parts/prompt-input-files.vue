<script setup lang="ts">
  import { computed, onScopeDispose, ref, useId, watch } from 'vue'

  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import * as en from '../../../../locales/en'
  import { relativePathOf } from '../../../../utils/file-entries'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Spinner from '../../../feedback/spinner/spinner.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import { usePromptInputFade } from '../composables/use-prompt-input-fade'
  import { FADE_CLASS } from '../lib/classes'
  import type { PromptInputFile } from '../types'

  defineOptions({ name: 'PromptInputFiles', inheritAttrs: false })

  interface Props {
    /** The attached files, in order, with their upload state. */
    items: PromptInputFile[]
    /** Hides the remove buttons. */
    readonly: boolean
    /** Test id of the owning PromptInput; the list appends its own part. */
    testId: string
  }

  const props = defineProps<Props>()

  const emit = defineEmits<{
    remove: [event: MouseEvent, index: number]
  }>()

  const { t, formatFileSize } = useLocale({ fileTokenGroup: en.fileTokenGroup })
  const baseId = useId()
  const listEl = ref<HTMLElement | null>(null)
  const { overflowing } = usePromptInputFade(listEl)
  const previews = new Map<globalThis.File, string>()
  const thumbnails = ref<Map<globalThis.File, string>>(new Map())

  const GLYPHS: Array<[RegExp, string]> = [
    [/^image\/|\.(png|jpe?g|gif|svg|webp|avif|ico)$/i, 'az az-image'],
    [/pdf$/i, 'az az-file-pdf'],
    [/json$|\.json$/i, 'az az-json'],
    [/sql$|\.sql$/i, 'az az-sql'],
    [/^video\/|\.(mp4|webm|mov)$/i, 'az az-video'],
    [/(zip|tar|gzip|x-7z|rar)$|\.(zip|tar|gz|tgz|7z|rar)$/i, 'az az-box'],
    [/(javascript|typescript|html|css|xml)$|\.(m?js|ts|vue|html|css|xml|ya?ml)$/i, 'az az-code'],
    [/(csv|spreadsheet|excel)|\.(csv|xlsx?)$/i, 'az az-file-excel']
  ]

  const statusOf = (item: PromptInputFile): string =>
    item.error ? 'error' : item.warning ? 'warning' : item.loading ? 'loading' : 'idle'

  const glyphOf = (item: PromptInputFile): string => {
    const { name, type = '' } = item.file
    for (const [pattern, glyph] of GLYPHS) {
      if (pattern.test(type) || pattern.test(name)) return glyph
    }
    return 'az az-file'
  }

  const nameOf = (item: PromptInputFile): string => relativePathOf(item.file)

  const metaOf = (item: PromptInputFile): string => {
    if (item.loading && !item.error)
      return typeof item.progress === 'number'
        ? t('fileTokenGroup.uploadProgress', { percent: Math.round(item.progress) })
        : ''
    return typeof item.file.size === 'number' ? formatFileSize(item.file.size) : ''
  }

  const messageOf = (item: PromptInputFile): string => item.error || item.warning || ''

  const tipOf = (item: PromptInputFile): string =>
    [nameOf(item), messageOf(item)].filter(Boolean).join('. ')

  const removeLabel = (item: PromptInputFile): string =>
    t(item.loading && !item.error ? 'fileTokenGroup.cancelUpload' : 'fileTokenGroup.remove', {
      name: nameOf(item)
    })

  const keys = computed<string[]>(() => {
    const seen = new Map<string, number>()
    return props.items.map((item) => {
      const name = nameOf(item)
      const nth = seen.get(name) ?? 0
      seen.set(name, nth + 1)
      return `${name}-${nth}`
    })
  })

  const messageId = (index: number): string => `${baseId}-message-${index}`

  const isImage = (file: PromptInputFile['file']): file is globalThis.File =>
    typeof globalThis.File !== 'undefined' &&
    file instanceof globalThis.File &&
    file.type.startsWith('image/')

  watch(
    () => props.items.map((item) => item.file),
    (files) => {
      if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return
      for (const [file, href] of previews) {
        if (files.includes(file)) continue
        URL.revokeObjectURL(href)
        previews.delete(file)
      }
      for (const file of files) {
        if (isImage(file) && !previews.has(file)) previews.set(file, URL.createObjectURL(file))
      }
      thumbnails.value = new Map(previews)
    },
    { immediate: true }
  )

  onScopeDispose(() => {
    for (const href of previews.values()) URL.revokeObjectURL(href)
    previews.clear()
  })

  const thumbnailOf = (item: PromptInputFile): string =>
    isImage(item.file) ? (thumbnails.value.get(item.file) ?? '') : ''

  const listLabel = computed<string>(() => t('fileTokenGroup.label'))

  const LIST_CLASS =
    'relative m-0 flex w-full min-w-0 list-none flex-nowrap items-center gap-(--spacing-xs) overflow-x-auto overflow-y-hidden data-[overflow]:overscroll-x-none p-0 ' +
    '-my-(--spacing-2xs) py-(--spacing-2xs) [scrollbar-width:none] ' +
    FADE_CLASS

  const CHIP_CLASS =
    'group/file flex h-(--height-control-md) shrink-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface) ps-(--spacing-2xs) pe-0.5 transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[status=warning]:border-(--warning-border) ' +
    'data-[status=error]:border-(--danger-border) ' +
    'data-[readonly]:pe-(--spacing-xs)'

  const THUMB_CLASS =
    'flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-surface-raised) text-label-sm text-(--text-muted) ' +
    'group-data-[status=error]/file:bg-transparent group-data-[status=error]/file:text-(--danger-mark) ' +
    'group-data-[status=warning]/file:text-(--warning-mark)'
</script>

<template>
  <ul
    ref="listEl"
    role="list"
    :aria-label="listLabel"
    :data-testid="`${testId}__files`"
    data-slot="prompt-input-files"
    :data-overflow="overflowing || null"
    :class="LIST_CLASS"
  >
    <li
      v-for="(item, index) in items"
      :key="keys[index]"
      data-slot="prompt-input-file"
      :data-status="statusOf(item)"
      :data-readonly="readonly || null"
      :data-testid="`${testId}__files__token`"
      :class="CHIP_CLASS"
    >
      <LazyTooltip
        :content="tipOf(item)"
        class="flex max-w-44 min-w-0 items-center gap-(--spacing-xs)"
      >
        <span
          aria-hidden="true"
          :class="THUMB_CLASS"
        >
          <Spinner
            v-if="item.loading && !item.error"
            class="size-3.5"
          />
          <img
            v-else-if="thumbnailOf(item) && !item.error"
            :src="thumbnailOf(item)"
            alt=""
            class="size-full object-cover"
          />
          <i
            v-else
            :class="item.error ? 'az az-circle-x' : glyphOf(item)"
          />
        </span>
        <span
          dir="auto"
          class="min-w-0 truncate text-label-sm text-(--text-default) group-data-[status=error]/file:text-(--text-danger)"
          data-slot="prompt-input-file-name"
          ><bdi>{{ nameOf(item) }}</bdi></span
        >
        <span
          v-if="metaOf(item) && !item.error"
          :data-testid="`${testId}__files__meta`"
          class="shrink-0 text-body-xs text-(--text-muted) tabular-nums"
          ><bdi>{{ metaOf(item) }}</bdi></span
        >
      </LazyTooltip>
      <span
        v-if="messageOf(item)"
        :id="messageId(index)"
        :data-testid="`${testId}__files__message`"
        class="sr-only"
        >{{ messageOf(item) }}</span
      >
      <IconButton
        v-if="!readonly"
        icon="az az-x"
        variant="ghost"
        size="small"
        :aria-label="removeLabel(item)"
        :aria-describedby="messageOf(item) ? messageId(index) : undefined"
        :data-testid="`${testId}__files__remove`"
        class="shrink-0"
        @click="(event: MouseEvent) => emit('remove', event, index)"
      />
    </li>
  </ul>
</template>
