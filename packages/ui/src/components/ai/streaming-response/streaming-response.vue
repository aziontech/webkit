<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import DocProse from '../../docs/doc-prose/doc-prose.vue'
  import Separator from '../../layout/separator/separator.vue'
  import MarkdownInline from '../lib/markdown-inline-cited'
  import MarkdownList from '../lib/markdown-list'
  import MathFormula from '../lib/math-formula'
  import {
    type MarkdownBlock,
    type MarkdownParse,
    parseMarkdownIncremental
  } from '../lib/parse-markdown'
  import type { SourcesItem } from '../sources/types'
  import { LazyCodeBlock } from './lib/lazy-code-block'
  import StreamingResponsePendingCode from './parts/streaming-response-pending-code.vue'
  import StreamingResponseTable from './parts/streaming-response-table.vue'

  defineOptions({
    name: 'StreamingResponse',
    inheritAttrs: false
  })

  export interface StreamingResponseProps {
    /** The model's Markdown so far. Parsed into elements, never injected as HTML: raw tags render as text and only http(s), mailto, tel, relative and hash links survive. */
    content?: string
    /** Tokens are still arriving: shows the caret, marks the region busy and keeps an unclosed code fence as plain text until it closes. */
    streaming?: boolean
    /** Sources the `[n]`, `[n][m]` and `[n, m]` citations in the content resolve against: each becomes a chip with the site's favicon and name that opens a card of the sources it cites. */
    sources?: SourcesItem[]
  }

  const props = withDefaults(defineProps<StreamingResponseProps>(), {
    content: '',
    streaming: false,
    sources: () => []
  })

  const attrs = useAttrs()

  const testId = computed<string>(() => String(attrs['data-testid'] ?? 'streaming-response'))
  let parsed: MarkdownParse | undefined

  const blocks = computed<MarkdownBlock[]>(() => {
    parsed = parseMarkdownIncremental(props.content, parsed)
    return parsed.blocks
  })
  const lastIndex = computed<number>(() => blocks.value.length - 1)
  const REVEAL_CLASS = 'animate-fade-in motion-reduce:animate-none'
  const ROOT_CLASS = 'w-full min-w-0 break-words'
  const BLOCK_CLASS = 'mt-(--spacing-md) first:mt-0'
  const caretInline = computed<boolean>(() => {
    const last = blocks.value[lastIndex.value]
    return Boolean(last && (last.type === 'paragraph' || last.type === 'heading'))
  })
</script>

<template>
  <div
    v-bind="$attrs"
    :aria-busy="streaming || undefined"
    :data-testid="testId"
    :data-streaming="streaming || null"
    data-slot="streaming-response"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
  >
    <DocProse
      variant="answer"
      :data-testid="`${testId}__prose`"
    >
      <template
        v-for="(block, i) in blocks"
        :key="i"
        v-memo="[block, streaming, i === lastIndex, sources, testId]"
      >
        <p v-if="block.type === 'paragraph'">
          <MarkdownInline
            :nodes="block.children"
            :sources="sources"
            :reveal-class="streaming && i === lastIndex ? REVEAL_CLASS : ''"
          /><span
            v-if="streaming && i === lastIndex"
            aria-hidden="true"
            :data-testid="`${testId}__caret`"
            class="ms-0.5 inline-block h-[1em] w-[0.5ch] translate-y-[0.15em] bg-(--text-default) animate-blink motion-reduce:animate-none"
          />
        </p>
        <component
          :is="`h${block.level}`"
          v-else-if="block.type === 'heading'"
          :data-level="block.level"
        >
          <MarkdownInline
            :nodes="block.children"
            :sources="sources"
            :reveal-class="streaming && i === lastIndex ? REVEAL_CLASS : ''"
          /><span
            v-if="streaming && i === lastIndex"
            aria-hidden="true"
            :data-testid="`${testId}__caret`"
            class="ms-0.5 inline-block h-[1em] w-[0.5ch] translate-y-[0.15em] bg-(--text-default) animate-blink motion-reduce:animate-none"
          />
        </component>
        <MarkdownList
          v-else-if="block.type === 'list'"
          :list="block"
          :sources="sources"
          :reveal-class="streaming && i === lastIndex ? REVEAL_CLASS : ''"
        />
        <LazyCodeBlock
          v-else-if="block.type === 'code' && (block.closed || !streaming)"
          :code="block.value"
          :language="block.language"
          :show-line-numbers="false"
          :bordered="false"
          size="medium"
          show-label
          dir="ltr"
          data-doc-chrome
          :class="BLOCK_CLASS"
          class="rounded-(--shape-card) bg-(--bg-surface-raised) [--code-block-max-height:none]"
        />
        <StreamingResponsePendingCode
          v-else-if="block.type === 'code'"
          :code="block.value"
          :language="block.language"
          :data-testid="`${testId}__pending-code`"
          data-doc-chrome
          :class="BLOCK_CLASS"
        />
        <MathFormula
          v-else-if="block.type === 'math' && (block.closed || !streaming)"
          :tex="block.value"
          display
          :class="BLOCK_CLASS"
        />
        <div
          v-else-if="block.type === 'math'"
          dir="ltr"
          :data-testid="`${testId}__pending-math`"
          :class="BLOCK_CLASS"
          class="whitespace-pre-wrap text-center text-(--text-muted)"
        >
          {{ block.value }}
        </div>
        <blockquote v-else-if="block.type === 'quote'">
          <p>
            <MarkdownInline
              :nodes="block.children"
              :sources="sources"
            />
          </p>
        </blockquote>
        <StreamingResponseTable
          v-else-if="block.type === 'table'"
          :header-cells="block.header"
          :rows="block.rows"
          :sources="sources"
          :test-id="`${testId}__table`"
          data-doc-chrome
          :class="BLOCK_CLASS"
        />
        <Separator
          v-else-if="block.type === 'rule'"
          :class="BLOCK_CLASS"
        />
      </template>
    </DocProse>
    <span
      v-if="streaming && !caretInline"
      aria-hidden="true"
      :data-testid="`${testId}__caret`"
      class="inline-block h-[1em] w-[0.5ch] bg-(--text-default) animate-blink motion-reduce:animate-none"
    />
  </div>
</template>
