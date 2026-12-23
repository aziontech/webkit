<script setup lang="ts">
  import { computed, onMounted, onScopeDispose, ref, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import ScrollArea from '../../layout/scroll-area/scroll-area.vue'
  import { useCodeBlockLines } from './composables/use-code-block-lines'
  import { useCodeBlockMotion } from './composables/use-code-block-motion'
  import { languageIcon, resolveFileIcon } from './lib/file-icon'
  import { withoutFinalNewline } from './lib/final-newline'
  import { isShellLanguage, languageName, stripShellPrompts } from './lib/language-name'
  import type { CodeBlockLineChange } from './lib/line-decorations'
  import CodeBlockLines from './parts/code-block-lines.vue'
  import CodeBlockTabs from './parts/code-block-tabs.vue'

  export type { CodeBlockLineChange }

  export type CodeBlockType = 'code' | 'output'

  /** Size of the code text: `small` is 12 px on a 20 px row (docs and panels), `medium` 14 px on a 22 px row (a chat answer). */
  export type CodeBlockSize = 'small' | 'medium'

  /** How a tab with an `original` draws its diff: one column of removed and added lines, or the two versions side by side. */
  export type CodeBlockDiffView = 'unified' | 'split'

  export type CodeBlockTab = {
    label: string
    value: string
    code: string
    language?: string
    fileName?: string
    fileIcon?: string
    highlightedLine?: number
    lineChanges?: CodeBlockLineChange[]
    original?: string
  }

  defineOptions({
    name: 'CodeBlock',
    inheritAttrs: false
  })

  export interface CodeBlockProps {
    /** Tab definitions with label, value, code, and optional language, filename, diff, or highlight metadata. */
    tabs?: CodeBlockTab[]
    /** Initial active tab when uncontrolled. */
    defaultValue?: string
    /** Code of a single snippet, used when `tabs` is empty. */
    code?: string
    /** Language of the single `code` snippet (highlighting and the label header). */
    language?: string
    /** Shows a gutter, as wide as the widest number, with zero-padded line numbers before each code line. Unset, code of two lines or more shows it; a command, an output and a single line do not. */
    showLineNumbers?: boolean
    /** Accessible name for the copy control (forwarded to CopyButton's aria-label). Empty uses the locale catalog (`Copy code`). */
    copyAriaLabel?: string
    /** Shows the copy control. Unset, a `code` block shows it and an `output` block does not; turn it off for a decorative block nobody copies from. */
    copyable?: boolean
    /** What the block holds: `code` the reader runs or reads, or `output` — what a command prints — drawn flat and muted under an "Output" label, without a copy control. */
    type?: CodeBlockType
    /** Shows a header naming the block when there is no tab strip or file name: the active tab's label, else the language's readable name (Shell, JavaScript). Unset, a block that draws its own frame shows it, and a flush block (`bordered` off) does not, because its host names it. */
    showLabel?: boolean
    /** Text of the label header; empty uses the tab label or the language name, or "Output" for an `output` block. */
    title?: string
    /** Staggered line entrance for website / marketing layouts (opacity + slide from -8 px). */
    animateLines?: boolean
    /** Draw the outer card border around the block. On by default; set to false to render flush inside a surface that already frames it. */
    bordered?: boolean
    /** How a tab with an `original` draws the diff the block computes: `unified` (one column) or `split` (side by side). */
    diffView?: CodeBlockDiffView
    /** Size of the code text and its rows: `small` (12 px on 20 px rows) or `medium` (14 px on 22 px rows, for a chat answer). */
    size?: CodeBlockSize
    /** Fills a flex column that has its own height: no height cap, and the code scrolls inside the column. */
    fill?: boolean
  }

  const props = withDefaults(defineProps<CodeBlockProps>(), {
    tabs: () => [],
    defaultValue: undefined,
    code: '',
    language: '',
    showLineNumbers: undefined,
    copyAriaLabel: '',
    copyable: undefined,
    type: 'code',
    showLabel: undefined,
    title: '',
    animateLines: false,
    bordered: true,
    diffView: 'unified',
    size: 'small',
    fill: false
  })

  const emit = defineEmits<{
    copy: [event: MouseEvent, code: string]
  }>()

  const valueModel = defineModel<string | undefined>({ default: undefined })

  defineSlots<{
    /** Leading mark of a tab in the tab strip; receives the tab. */
    'tab-icon'(props: { tab: CodeBlockTab }): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ codeBlock: en.codeBlock })
  const contentEl = ref<HTMLElement | null>(null)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'code-block')
  const uid = useId()
  const panelId = `${uid}-panel`

  const normalizedTabs = computed<CodeBlockTab[]>(() => {
    const tabs =
      props.tabs.length > 0
        ? props.tabs
        : [{ label: '', value: 'code', code: props.code, language: props.language || undefined }]
    return tabs
      .filter((tab) => Boolean(tab?.value && (tab.code || tab.original)))
      .map(withoutFinalNewline)
  })

  const hasTab = (value: string | undefined) =>
    Boolean(value) && normalizedTabs.value.some((tab) => tab.value === value)

  const activeValue = computed({
    get: () =>
      [valueModel.value, props.defaultValue].find(hasTab) ?? normalizedTabs.value[0]?.value ?? '',
    set: (next: string) => {
      valueModel.value = next
    }
  })

  const activeTab = computed(
    () =>
      normalizedTabs.value.find((tab) => tab.value === activeValue.value) ??
      normalizedTabs.value[0] ??
      null
  )

  const showTabHeader = computed(() => normalizedTabs.value.length > 1)

  const activeTabIndex = computed(() =>
    activeTab.value ? normalizedTabs.value.indexOf(activeTab.value) : -1
  )

  const showFileNameBar = computed(() => Boolean(activeTab.value?.fileName))

  const isOutput = computed(() => props.type === 'output')

  const canCopy = computed(() => Boolean(copyValue.value) && (props.copyable ?? !isOutput.value))

  const showLabelBar = computed(
    () =>
      Boolean(activeTab.value) &&
      !showTabHeader.value &&
      !showFileNameBar.value &&
      ((props.showLabel ?? props.bordered) || isOutput.value || Boolean(props.title))
  )

  const copyInHeader = computed(() => canCopy.value && showLabelBar.value)

  const copyInFileName = computed(() => canCopy.value && showFileNameBar.value)

  const copyInTabs = computed(() => canCopy.value && showTabHeader.value && !showFileNameBar.value)

  const copyGutter = computed(
    () => canCopy.value && !showLabelBar.value && !showFileNameBar.value && !showTabHeader.value
  )

  const labelText = computed(() => {
    if (props.title) return props.title
    if (isOutput.value) return t('codeBlock.output')
    return (
      activeTab.value?.label || languageName(activeTab.value?.language, t('codeBlock.plainText'))
    )
  })

  const copyValue = computed(() =>
    activeTab.value ? stripShellPrompts(activeTab.value.code, activeTab.value.language) : ''
  )

  const activeFileIcon = computed(() =>
    resolveFileIcon(
      activeTab.value?.language,
      activeTab.value?.fileIcon,
      activeTab.value?.fileName || activeTab.value?.label
    )
  )

  const labelIcon = computed(() => {
    if (isOutput.value) return 'az az-align-left'
    const tab = activeTab.value
    return (
      tab?.fileIcon ||
      languageIcon(undefined, props.title) ||
      languageIcon(tab?.language, tab?.fileName || tab?.label) ||
      'az az-code'
    )
  })

  const contentWidth = ref(0)
  let sizeObserver: ResizeObserver | null = null
  let sizeFrame = 0
  onMounted(() => {
    if (!contentEl.value || typeof ResizeObserver === 'undefined') return
    sizeObserver = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0
      cancelAnimationFrame(sizeFrame)
      sizeFrame = requestAnimationFrame(() => {
        contentWidth.value = width
      })
    })
    sizeObserver.observe(contentEl.value)
  })
  onScopeDispose(() => {
    sizeObserver?.disconnect()
    if (sizeFrame) cancelAnimationFrame(sizeFrame)
  })
  const SPLIT_MIN_WIDTH = 640
  const { isSplit, showDiffGutter, displayLines, splitRows } = useCodeBlockLines(
    activeTab,
    isOutput,
    () =>
      props.diffView === 'split' &&
      (contentWidth.value === 0 || contentWidth.value >= SPLIT_MIN_WIDTH)
  )

  const isSingleLine = computed(() => displayLines.value.length === 1)

  const numbered = computed(
    () =>
      props.showLineNumbers ??
      (!isSingleLine.value && !isOutput.value && !isShellLanguage(activeTab.value?.language))
  )

  const indexOf = (value: string) => normalizedTabs.value.findIndex((tab) => tab.value === value)
  const motion = useCodeBlockMotion({
    contentEl,
    animateLines: () => props.animateLines,
    value: () => activeValue.value,
    code: () => activeTab.value?.code,
    indexOf,
    activeIndex: () => indexOf(activeValue.value),
    hasTabs: () => normalizedTabs.value.length > 0,
    lineCount: () => displayLines.value.length
  })

  const CONTENT_CLASS =
    'relative flex max-h-[var(--code-block-max-height,320px)] min-h-0 shrink flex-col overflow-hidden ' +
    'group-data-[fill]/code-block:max-h-none group-data-[fill]/code-block:flex-1'

  const LABEL_CLASS =
    'sticky top-0 z-3 flex h-(--height-bar-sm) shrink-0 items-center gap-(--spacing-xs) overflow-hidden bg-inherit px-(--spacing-sm) @sm:ps-(--spacing-lg) ' +
    'in-data-[bordered]:border-b in-data-[bordered]:border-(--border-default)'

  const ROOT_CLASS =
    'group/code-block flex h-[var(--code-block-height,auto)] w-full @container flex-col overflow-clip rounded-(--shape-control) bg-(--bg-surface) ' +
    'data-[bordered]:border data-[bordered]:border-(--border-default) ' +
    'data-[type=output]:bg-(--bg-canvas) data-[fill]:min-h-0'
</script>

<template>
  <div
    v-bind="$attrs"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-bordered="bordered || null"
    :data-copyable="canCopy || null"
    :data-copy-gutter="copyGutter || null"
    :data-type="type"
    :data-size="size"
    :data-fill="fill || null"
    :data-testid="testId"
    data-slot="code-block"
  >
    <div
      v-if="showLabelBar"
      :class="LABEL_CLASS"
      :data-testid="`${testId}__label`"
    >
      <span class="text-label-code-sm flex size-4 shrink-0 items-center justify-center">
        <i
          :class="cn('text-(--text-muted)', labelIcon)"
          aria-hidden="true"
        />
      </span>
      <span
        class="text-body-code-sm min-w-0 flex-1 truncate text-(--text-muted)"
        :data-testid="`${testId}__label-text`"
      >
        <bdi>{{ labelText }}</bdi>
      </span>
      <CopyButton
        v-if="copyInHeader"
        :value="copyValue"
        :aria-label="copyAriaLabel || t('codeBlock.copy')"
        variant="ghost"
        size="small"
        :data-testid="`${testId}__copy`"
        @copy="(event: MouseEvent, code: string) => emit('copy', event, code)"
      />
    </div>

    <CodeBlockTabs
      v-if="showTabHeader"
      :tabs="normalizedTabs"
      :value="activeValue"
      :id-prefix="`${uid}-tab`"
      :panel-id="panelId"
      :test-id="testId"
      @select="(_event: Event, value: string) => (activeValue = value)"
    >
      <template
        v-if="$slots['tab-icon']"
        #tab-icon="{ tab }"
      >
        <slot
          name="tab-icon"
          :tab="tab"
        />
      </template>
      <template
        v-if="copyInTabs"
        #actions
      >
        <CopyButton
          :value="copyValue"
          :aria-label="copyAriaLabel || t('codeBlock.copy')"
          variant="ghost"
          size="small"
          class="me-(--spacing-xs)"
          :data-testid="`${testId}__copy`"
          @copy="(event: MouseEvent, code: string) => emit('copy', event, code)"
        />
      </template>
    </CodeBlockTabs>

    <div
      v-if="showFileNameBar && activeTab"
      class="flex h-(--height-bar-sm) shrink-0 items-center gap-(--spacing-xs) overflow-hidden border-b border-(--border-default) bg-(--bg-surface-raised) px-(--spacing-sm)"
      :data-testid="`${testId}__filename`"
    >
      <span
        class="text-label-code-sm flex size-4 shrink-0 items-center justify-center"
        :data-testid="`${testId}__filename-icon`"
      >
        <i
          :class="cn('text-(--text-default)', activeFileIcon)"
          aria-hidden="true"
        />
      </span>
      <span
        class="text-body-code-sm min-w-0 flex-1 truncate text-(--text-muted)"
        :data-testid="`${testId}__filename-label`"
        :title="activeTab.fileName"
      >
        <bdi>{{ activeTab.fileName }}</bdi>
      </span>
      <CopyButton
        v-if="copyInFileName"
        :value="copyValue"
        :aria-label="copyAriaLabel || t('codeBlock.copy')"
        variant="ghost"
        size="small"
        :data-testid="`${testId}__copy`"
        @copy="(event: MouseEvent, code: string) => emit('copy', event, code)"
      />
    </div>

    <div
      ref="contentEl"
      dir="ltr"
      :class="CONTENT_CLASS"
      :data-testid="`${testId}__content`"
    >
      <div
        v-if="copyGutter"
        class="absolute end-0 top-0 z-2 pe-(--spacing-sm) pt-(--spacing-sm) data-[single-line]:top-1/2 data-[single-line]:-translate-y-1/2 data-[single-line]:pt-0"
        :data-single-line="isSingleLine || null"
        :data-testid="`${testId}__copy-anchor`"
      >
        <CopyButton
          :value="copyValue"
          :aria-label="copyAriaLabel || t('codeBlock.copy')"
          variant="outline"
          size="small"
          :data-testid="`${testId}__copy`"
          @copy="(event: MouseEvent, code: string) => emit('copy', event, code)"
        />
      </div>

      <ScrollArea
        orientation="both"
        :class="
          cn('min-h-0 min-w-0 flex-1 py-(--spacing-sm)', 'focus-visible:ring-offset-(--bg-surface)')
        "
        :data-single-line="isSingleLine || null"
        :data-testid="`${testId}__scroll`"
      >
        <div
          v-if="activeTab"
          :role="showTabHeader ? 'tabpanel' : undefined"
          :id="showTabHeader ? panelId : undefined"
          :aria-labelledby="showTabHeader ? `${uid}-tab-${activeTabIndex}` : undefined"
          class="min-w-full w-max data-[split]:w-full group-data-[fill]/code-block:flex group-data-[fill]/code-block:min-h-full group-data-[fill]/code-block:flex-col"
          :data-split="isSplit || null"
          :data-testid="`${testId}__panel`"
        >
          <CodeBlockLines
            :lines="displayLines"
            :rows="splitRows"
            :split="isSplit"
            :tab-value="activeTab.value"
            :show-line-numbers="numbered"
            :show-diff-gutter="showDiffGutter"
            :added-label="t('codeBlock.added')"
            :removed-label="t('codeBlock.removed')"
            :original-label="t('codeBlock.original')"
            :modified-label="t('codeBlock.modified')"
            :version="motion.version.value"
            :mode="motion.mode.value"
            :ready="motion.ready.value"
            :revealed="motion.revealed.value"
            :enter-from="motion.enterFrom.value"
            :test-id="testId"
          />
        </div>
      </ScrollArea>
    </div>
  </div>
</template>
