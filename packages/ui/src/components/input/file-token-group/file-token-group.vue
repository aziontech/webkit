<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, useAttrs, useId } from 'vue'

  import { useLocale } from '../../../composables/use-locale/use-locale'
  import * as en from '../../../locales/en'
  import { relativePathOf } from '../../../utils/file-entries'
  import Button from '../../action/button/button.vue'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import Progress from '../../feedback/progress/progress.vue'

  defineOptions({ name: 'FileTokenGroup', inheritAttrs: false })

  /** Layout axis of the tokens. */
  export type FileTokenGroupOrientation = 'vertical' | 'horizontal'

  export interface FileTokenGroupFile {
    name: string
    webkitRelativePath?: string
    size?: number
    type?: string
    lastModified?: number
  }

  export interface FileTokenGroupItem {
    file: File | FileTokenGroupFile
    loading?: boolean
    progress?: number
    error?: string
    warning?: string
  }

  export interface FileTokenGroupProps {
    /** The files, in order; each with its optional upload state, error and warning. */
    items?: FileTokenGroupItem[]
    /** Vertical stacks full-width tokens; horizontal wraps compact tokens in rows. */
    orientation?: FileTokenGroupOrientation
    /** Shows this many tokens and a Show more toggle for the rest. 0 shows them all. */
    limit?: number
    /** Shows the size beside the name, formatted for the locale. */
    showFileSize?: boolean
    /** Shows the last-modified date, formatted for the locale. */
    showFileLastModified?: boolean
    /** Hides the remove buttons; the list is for reading only. */
    readonly?: boolean
    /** Accessible name of the list. Empty uses the locale catalog (`Files`). */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<FileTokenGroupProps>(), {
    items: () => [],
    orientation: 'vertical',
    limit: 0,
    showFileSize: true,
    showFileLastModified: false,
    readonly: false,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** The remove button of the token at `index` was pressed. The parent removes it from `items`. */
    remove: [event: MouseEvent, payload: { index: number; item: FileTokenGroupItem }]
  }>()

  const attrs = useAttrs()
  const { t, formatFileSize, formatDate } = useLocale({ fileTokenGroup: en.fileTokenGroup })
  const baseId = useId()

  const rootEl = ref<HTMLUListElement | null>(null)
  const expanded = ref(false)

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'file-token-group'
  })
  const rootAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const layout = computed<FileTokenGroupOrientation>(() =>
    props.orientation === 'horizontal' ? 'horizontal' : 'vertical'
  )

  const hidden = computed<number>(() =>
    props.limit > 0 ? Math.max(0, props.items.length - props.limit) : 0
  )
  const visible = computed<FileTokenGroupItem[]>(() =>
    hidden.value > 0 && !expanded.value ? props.items.slice(0, props.limit) : props.items
  )

  const statusOf = (item: FileTokenGroupItem): string =>
    item.error ? 'error' : item.warning ? 'warning' : item.loading ? 'loading' : 'idle'

  const GLYPHS: Array<[RegExp, string]> = [
    [/^image\/|\.(png|jpe?g|gif|svg|webp|avif|ico)$/i, 'az az-image'],
    [/pdf$/i, 'az az-file-pdf'],
    [/^video\/|\.(mp4|webm|mov)$/i, 'az az-video'],
    [/(zip|tar|gzip|x-7z|rar)$|\.(zip|tar|gz|tgz|7z|rar)$/i, 'az az-box'],
    [
      /(json|javascript|typescript|html|css|xml|sql)$|\.(json|m?js|ts|vue|html|css|xml|sql|ya?ml)$/i,
      'az az-code'
    ],
    [/(csv|spreadsheet|excel)|\.(csv|xlsx?)$/i, 'az az-file-excel']
  ]
  const glyphOf = (file: FileTokenGroupFile): string => {
    for (const [pattern, glyph] of GLYPHS) {
      if (pattern.test(file.type ?? '') || pattern.test(file.name)) return glyph
    }
    return 'az az-file'
  }

  const mounted = ref(false)
  onMounted(() => (mounted.value = true))

  const uploading = (item: FileTokenGroupItem): boolean => Boolean(item.loading && !item.error)

  const metaOf = (item: FileTokenGroupItem): string => {
    const file: FileTokenGroupFile = item.file
    const parts: string[] = []
    if (props.showFileSize && typeof file.size === 'number') parts.push(formatFileSize(file.size))
    if (props.showFileLastModified && typeof file.lastModified === 'number') {
      parts.push(
        t('fileTokenGroup.modified', {
          date: formatDate(file.lastModified, {
            dateStyle: 'medium',
            ...(mounted.value ? {} : { timeZone: 'UTC' })
          })
        })
      )
    }
    if (uploading(item)) {
      parts.push(
        typeof item.progress === 'number'
          ? t('fileTokenGroup.uploadProgress', { percent: Math.round(item.progress) })
          : t('fileTokenGroup.uploadPending')
      )
    }
    return parts.join(' · ')
  }

  const messageId = (index: number): string => `${baseId}-message-${index}`

  const focusAfterRemoval = async (index: number): Promise<void> => {
    await nextTick()
    const buttons = Array.from(
      rootEl.value?.querySelectorAll<HTMLElement>(
        '[data-slot="file-token-remove"] button, [data-slot="file-token-remove"] a'
      ) ?? []
    )
    const target = buttons[index] ?? buttons[index - 1]
    if (target) target.focus()
    else rootEl.value?.focus()
  }

  const onDismiss = (event: MouseEvent, index: number): void => {
    const item = props.items[index]
    if (!item) return
    emit('remove', event, { index, item })
    void focusAfterRemoval(index)
  }

  const LIST_CLASS =
    'm-0 flex list-none gap-(--spacing-xs) p-0 outline-none ' +
    'group-data-[orientation=vertical]/ftg:flex-col group-data-[orientation=horizontal]/ftg:flex-row group-data-[orientation=horizontal]/ftg:flex-wrap'

  const TOKEN_CLASS =
    'flex min-w-0 flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs) transition-colors ' +
    'duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[status=warning]:border-(--warning-border) data-[status=error]:border-(--danger-border) ' +
    'group-data-[orientation=horizontal]/ftg:w-(--container-3xs) group-data-[orientation=horizontal]/ftg:max-w-full'
</script>

<template>
  <div
    data-slot="file-token-group"
    v-bind="rootAttrs"
    :data-testid="testId"
    :data-orientation="layout"
    :data-readonly="readonly || null"
    class="group/ftg flex w-full flex-col gap-(--spacing-xs)"
  >
    <ul
      ref="rootEl"
      role="list"
      tabindex="-1"
      :aria-label="ariaLabel || t('fileTokenGroup.label')"
      :data-testid="`${testId}__list`"
      :class="LIST_CLASS"
    >
      <li
        v-for="(item, index) in visible"
        :key="`${index}-${relativePathOf(item.file)}`"
        :data-testid="`${testId}__token`"
        :data-status="statusOf(item)"
        :class="TOKEN_CLASS"
      >
        <div class="flex min-w-0 items-center gap-(--spacing-xs)">
          <i
            :class="glyphOf(item.file)"
            class="shrink-0 text-body-md text-(--text-muted)"
            aria-hidden="true"
          />
          <div class="flex min-w-0 flex-1 flex-col">
            <span
              class="truncate text-label-sm text-(--text-default)"
              :title="relativePathOf(item.file)"
              ><bdi>{{ relativePathOf(item.file) }}</bdi></span
            >
            <span
              v-if="metaOf(item)"
              :data-testid="`${testId}__meta`"
              class="truncate text-body-xs text-(--text-muted)"
              ><bdi>{{ metaOf(item) }}</bdi></span
            >
          </div>
          <span
            v-if="!readonly"
            data-slot="file-token-remove"
            class="ms-auto flex shrink-0"
          >
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              :aria-label="
                t(uploading(item) ? 'fileTokenGroup.cancelUpload' : 'fileTokenGroup.remove', {
                  name: relativePathOf(item.file)
                })
              "
              :aria-describedby="item.error || item.warning ? messageId(index) : undefined"
              :data-testid="`${testId}__remove`"
              @click="onDismiss($event, index)"
            />
          </span>
        </div>
        <Progress
          v-if="uploading(item)"
          :value="item.progress ?? 0"
          :indeterminate="typeof item.progress !== 'number'"
          size="tiny"
          variant="rounded"
          :aria-label="t('fileTokenGroup.uploading', { name: relativePathOf(item.file) })"
        />
        <p
          v-if="item.error || item.warning"
          :id="messageId(index)"
          :data-testid="`${testId}__message`"
          :data-status="item.error ? 'error' : 'warning'"
          class="group/message m-0 flex items-start gap-(--spacing-2xs) text-label-sm text-(--text-default) data-[status=error]:text-(--text-danger)"
        >
          <span
            class="flex h-lh shrink-0 items-center"
            aria-hidden="true"
          >
            <i
              :class="item.error ? 'az az-circle-x' : 'az az-triangle-alert'"
              class="text-(--warning-mark) group-data-[status=error]/message:text-(--danger-mark)"
            />
          </span>
          <span class="min-w-0">{{ item.error || item.warning }}</span>
        </p>
      </li>
    </ul>
    <div
      v-if="hidden > 0"
      class="flex"
    >
      <Button
        variant="ghost"
        size="small"
        :label="
          expanded ? t('fileTokenGroup.showLess') : t('fileTokenGroup.showMore', { count: hidden })
        "
        :icon="expanded ? 'az az-chevron-up' : 'az az-chevron-down'"
        :aria-expanded="expanded ? 'true' : 'false'"
        :data-testid="`${testId}__toggle`"
        @click="expanded = !expanded"
      />
    </div>
  </div>
</template>
