<script setup lang="ts">
  import { computed } from 'vue'

  import { useLazyChunks } from '../../../../composables/use-lazy-chunks'
  import type { CodeBlockDisplayLine, CodeBlockSplitRow } from '../composables/use-code-block-lines'
  import { formatLineNumber, getHighlightTokenClass } from '../lib/highlight-code'
  import { type CodeBlockLineState, getDiffMarker } from '../lib/line-decorations'
  import {
    type CodeBlockLineMotionMode,
    getCodeBlockLineDelayStyle,
    getCodeBlockLineSwapDelayStyle
  } from '../presets/transitions'

  defineOptions({ name: 'CodeBlockLines', inheritAttrs: false })

  interface Props {
    /** The lines to render in the unified view. */
    lines: CodeBlockDisplayLine[]
    /** The paired rows to render in the split view. */
    rows: CodeBlockSplitRow[]
    /** Renders the split view. */
    split: boolean
    /** Accessible name of the original side. */
    originalLabel: string
    /** Accessible name of the modified side. */
    modifiedLabel: string
    /** Value of the shown tab; part of each line key. */
    tabValue: string
    /** Shows the line number gutter. */
    showLineNumbers: boolean
    /** Screen reader text of an added line. */
    addedLabel: string
    /** Screen reader text of a removed line. */
    removedLabel: string
    /** Test id of the owning CodeBlock; each part appends its own name. */
    testId: string
    /** Shows the diff marker column. */
    showDiffGutter: boolean
    /** Swap counter; part of each line key so a swap remounts the lines. */
    version: number
    /** Which per-line stagger is running. */
    mode: CodeBlockLineMotionMode
    /** The stagger may start. */
    ready: boolean
    /** Lines below this index wait hidden. */
    revealed: number
    /** Where hidden lines enter from: the line itself, a tab side, or nowhere. */
    enterFrom: string
  }

  const props = defineProps<Props>()

  const { split: splitChunksOf, observe } = useLazyChunks({ rowHeight: 24 })
  const chunks = computed(() => splitChunksOf(props.split ? [] : props.lines))
  const splitChunks = computed(() => splitChunksOf(props.rows))
  const gutterStyle = computed(() => {
    let widest = 0
    for (const line of props.lines) widest = Math.max(widest, line.number)
    for (const row of props.rows)
      widest = Math.max(widest, row.start?.number ?? 0, row.end?.number ?? 0)
    return { width: `${Math.max(2, String(widest).length)}ch` }
  })
  const changeLabel = (state: string) =>
    state === 'added' ? props.addedLabel : state === 'removed' ? props.removedLabel : ''

  const motionState = (index: number) => {
    if (!props.mode) return undefined
    return props.ready && index < props.revealed ? 'shown' : 'hidden'
  }

  const motionStyle = (index: number) => {
    if (props.mode === 'swap') return getCodeBlockLineSwapDelayStyle(index)
    return props.mode === 'enter' ? getCodeBlockLineDelayStyle(index) : undefined
  }

  const LINES_CLASS =
    'flex min-w-full w-max flex-col ' +
    '*:data-line:relative *:data-line:flex *:data-line:min-w-full *:data-line:w-max ' +
    '*:data-line:items-center *:data-line:gap-(--spacing-xs) *:data-line:px-(--spacing-sm) ' +
    '*:data-line:py-(--spacing-2xs) *:data-line:text-label-code-sm ' +
    '*:data-line:group-data-[size=medium]/code-block:text-label-code-md ' +
    '*:data-line:data-[state=added]:bg-(--success)/40 *:data-line:data-[state=removed]:bg-(--danger)/40 ' +
    '*:data-line:data-[state=highlighted]:bg-(--info)/40 ' +
    '**:data-line-code:text-label-code-sm **:data-line-code:group-data-[size=medium]/code-block:text-label-code-md ' +
    '**:data-line-code:relative **:data-line-code:z-1 **:data-line-code:whitespace-pre ' +
    '**:data-line-code:pe-(--spacing-sm)'

  const COPY_FADE_CLASS =
    'pointer-events-none sticky end-0 z-1 -ms-13 hidden w-16 shrink-0 self-stretch bg-(--bg-surface) ' +
    'group-data-[copy-gutter]/code-block:block [mask-image:linear-gradient(to_right,transparent,black_24px)]'

  const LINE_HOVER_CLASS =
    'pointer-events-none absolute inset-0 z-0 bg-(--bg-hover) opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover:opacity-100 ' +
    'in-data-[state=added]:hidden in-data-[state=removed]:hidden'

  const LINE_SIGN_CLASS =
    'relative z-1 w-2 shrink-0 text-center ' +
    'in-data-[state=added]:text-(--success-foreground) in-data-[state=removed]:text-(--danger-foreground)'

  const LINE_NUMBER_CLASS =
    'relative z-1 shrink-0 text-end tabular-nums text-(--code-syntax-line-number)'

  const LINE_MOTION_CLASS =
    'data-[motion]:transition data-[motion]:duration-moderate-02 data-[motion]:ease-productive-entrance ' +
    'data-[motion]:motion-reduce:translate-none data-[motion]:motion-reduce:opacity-100 data-[motion]:motion-reduce:transition-none ' +
    'data-[motion=shown]:translate-x-0 data-[motion=shown]:opacity-100 data-[motion=hidden]:opacity-0 ' +
    'data-[motion=hidden]:data-[enter-from=line]:-translate-x-2 ' +
    'data-[motion=hidden]:data-[enter-from=right]:translate-x-(--spacing-md) data-[motion=hidden]:data-[enter-from=right]:rtl:-translate-x-(--spacing-md) ' +
    'data-[motion=hidden]:data-[enter-from=left]:-translate-x-(--spacing-md) data-[motion=hidden]:data-[enter-from=left]:rtl:translate-x-(--spacing-md) ' +
    'data-[motion=hidden]:data-[enter-from=none]:translate-x-0'

  const SIDE_CLASS =
    'min-w-0 overflow-x-auto overscroll-x-none outline-none focus-ring-inset ' +
    'data-[side=start]:border-e data-[side=start]:border-(--border-muted)'

  const LINE_MARKER_CLASS =
    'pointer-events-none absolute inset-y-0 start-0 z-2 w-[2px] ' +
    'in-data-[state=added]:bg-(--success-border) in-data-[state=removed]:bg-(--danger-border) in-data-[state=highlighted]:bg-(--info-border)'
</script>

<template>
  <div
    v-if="!split"
    v-bind="$attrs"
    dir="ltr"
    class="*:data-line:@sm:px-(--spacing-lg) **:data-line-code:group-data-[copy-gutter]/code-block:pe-11"
    :class="LINES_CLASS"
    :data-testid="`${testId}__lines`"
  >
    <template
      v-for="chunk in chunks"
      :key="chunk.index"
    >
      <div
        v-if="!chunk.mounted"
        :ref="(el) => observe(el, chunk.index)"
        :data-chunk="chunk.index"
        aria-hidden="true"
        class="shrink-0"
        :style="{ height: `${chunk.estimatedHeight}px` }"
      />
      <template v-else>
        <div
          v-for="(line, offset) in chunk.items"
          :key="`${tabValue}-${version}-${chunk.start + offset}`"
          data-line
          class="group"
          :class="mode && LINE_MOTION_CLASS"
          :style="motionStyle(chunk.start + offset)"
          :data-motion="motionState(chunk.start + offset)"
          :data-enter-from="mode ? enterFrom : undefined"
          :data-testid="`${testId}__line`"
          :data-state="line.state"
        >
          <span
            :class="LINE_HOVER_CLASS"
            aria-hidden="true"
          />
          <span
            v-if="showDiffGutter"
            :class="LINE_SIGN_CLASS"
            :data-testid="`${testId}__diff-marker`"
            aria-hidden="true"
          >
            {{ getDiffMarker(line.state) }}
          </span>
          <span
            v-if="showLineNumbers"
            :class="LINE_NUMBER_CLASS"
            :style="gutterStyle"
            :data-testid="`${testId}__line-number`"
          >
            {{ formatLineNumber(line.number) }}
          </span>
          <span
            v-if="changeLabel(line.state)"
            class="sr-only"
            >{{ changeLabel(line.state) }}</span
          >
          <code
            data-line-code
            :data-testid="`${testId}__line-content`"
          >
            <span
              v-for="(token, tokenIndex) in line.tokens"
              :key="tokenIndex"
              :class="getHighlightTokenClass(token.type)"
            >
              {{ token.text }}
            </span>
          </code>
          <span
            v-if="line.state !== 'default'"
            :class="LINE_MARKER_CLASS"
            aria-hidden="true"
            :data-testid="`${testId}__line-indicator`"
          />
          <span
            v-if="lines.length === 1 && line.state === 'default'"
            :class="COPY_FADE_CLASS"
            :data-testid="`${testId}__copy-fade`"
            aria-hidden="true"
            ><span :class="LINE_HOVER_CLASS"
          /></span>
        </div>
      </template>
    </template>
  </div>
  <div
    v-else
    v-bind="$attrs"
    dir="ltr"
    class="grid w-full grid-cols-2 group-data-[fill]/code-block:flex-1"
    :data-testid="`${testId}__split`"
  >
    <div
      v-for="side in ['start', 'end'] as const"
      :key="side"
      role="group"
      tabindex="0"
      :aria-label="side === 'start' ? originalLabel : modifiedLabel"
      :data-side="side"
      :data-testid="`${testId}__side`"
      :class="SIDE_CLASS"
    >
      <div
        class="*:data-line:data-[state=empty]:bg-(--bg-canvas)"
        :class="LINES_CLASS"
      >
        <template
          v-for="chunk in splitChunks"
          :key="chunk.index"
        >
          <div
            v-if="!chunk.mounted"
            :ref="(el) => side === 'start' && observe(el, chunk.index)"
            :data-chunk="chunk.index"
            aria-hidden="true"
            class="shrink-0"
            :style="{ height: `${chunk.estimatedHeight}px` }"
          />
          <template v-else>
            <div
              v-for="(pair, offset) in chunk.items"
              :key="`${tabValue}-${side}-${chunk.start + offset}`"
              data-line
              :data-state="pair[side]?.state ?? 'empty'"
              :data-testid="`${testId}__split-line`"
            >
              <span
                :class="LINE_SIGN_CLASS"
                aria-hidden="true"
                >{{ getDiffMarker((pair[side]?.state ?? 'default') as CodeBlockLineState) }}</span
              >
              <span
                v-if="showLineNumbers"
                :class="LINE_NUMBER_CLASS"
                :style="gutterStyle"
                >{{ pair[side] ? formatLineNumber(pair[side].number) : '' }}</span
              >
              <span
                v-if="pair[side] && changeLabel(pair[side].state)"
                class="sr-only"
                >{{ changeLabel(pair[side].state) }}</span
              >
              <code
                data-line-code
                :data-testid="`${testId}__split-content`"
                ><span
                  v-for="(token, tokenIndex) in pair[side]?.tokens ?? []"
                  :key="tokenIndex"
                  :class="getHighlightTokenClass(token.type)"
                  >{{ token.text }}</span
                >{{ pair[side] ? '' : ' ' }}</code
              >
              <span
                v-if="pair[side] && pair[side].state !== 'default'"
                :class="LINE_MARKER_CLASS"
                aria-hidden="true"
              />
            </div>
          </template>
        </template>
      </div>
    </div>
  </div>
</template>
