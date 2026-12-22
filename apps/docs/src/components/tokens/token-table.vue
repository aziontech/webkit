<script setup lang="ts">
  import Table from '@aziontech/ui/table'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { useBreakpoint } from '../../composables/use-breakpoint'
  import { messages } from '../../lib/i18n'
  import {
    BREAKPOINT_ORDER,
    tailwindClass,
    type TokenKind,
    type TokenSampleKind,
    usageGroups
  } from '../../lib/tokens'
  import type { Token, TokenUsage } from '../../lib/types'
  import DeferredRender from '../deferred-render.vue'
  import CopyText from '../docs-copy-text.vue'
  import InlineCode from './inline-code.vue'
  import MotionSample from './motion-sample.vue'
  import TokenSample from './token-sample.vue'

  const props = withDefaults(
    defineProps<{
      tokens: Token[]
      kind: TokenKind
      caption: string
      sample?: TokenSampleKind
      sampleText?: string
      title?: string
      description?: string
      usage?: TokenUsage
      headingLevel?: 2 | 3
      /** Renders the rows on the client once the table nears the viewport; the page ships a sized placeholder. */
      lazy?: boolean
    }>(),
    {
      sample: 'none',
      sampleText: '',
      title: '',
      description: '',
      usage: undefined,
      headingLevel: 3,
      lazy: false
    }
  )

  const t = messages
  const breakpoint = useBreakpoint()
  const WIDE: TokenSampleKind[] = ['bar', 'type', 'font', 'weight']
  const MOTION: TokenSampleKind[] = ['ease', 'animation']

  const paired = computed(() => props.tokens.some((token) => token.dark))
  const groups = computed(() => usageGroups(props.tokens))
  const withUsage = computed(() =>
    groups.value.some((group) => !group.usage && group.tokens.some((token) => token.usage))
  )
  const withClass = computed(() =>
    props.tokens.some((token) => tailwindClass(token.name, props.kind))
  )
  const wide = computed(() => WIDE.includes(props.sample))

  type Column = { id: string; header: string; grow?: 1 | 2 | 3; width?: string }

  const sampleColumn = computed<Column>(() => ({
    id: 'sample',
    header: paired.value || props.sample === 'shadow' ? `${t.light} · ${t.dark}` : t.sample,
    ...(props.sample === 'bar'
      ? {
          width: withUsage.value
            ? 'flex-[0_0_8rem]! @max-xl/table:basis-full!'
            : 'flex-[0_0_26.5rem]! @max-xl/table:basis-full!'
        }
      : wide.value
        ? { grow: 3 as const, width: '@max-xl/table:basis-full!' }
        : MOTION.includes(props.sample)
          ? { width: 'flex-[0_0_15rem]! @max-xl/table:basis-full!' }
          : { width: 'flex-[0_0_6.5rem]!' })
  }))

  const valueColumn = computed<Column>(() => ({
    id: 'value',
    header: t.value,
    ...(paired.value
      ? { width: 'flex-[0_0_14.5rem]! @max-xl/table:basis-full!' }
      : { grow: 2 as const, width: '@max-xl/table:basis-full!' })
  }))

  const columns = computed<Column[]>(() => [
    ...(props.sample === 'none' ? [] : [sampleColumn.value]),
    {
      id: 'name',
      header: withClass.value ? `${t.token} · ${t.tailwind}` : t.token,
      width: 'min-w-52!'
    },
    valueColumn.value,
    ...(withUsage.value ? [{ id: 'usage', header: t.usage, grow: 3 as const }] : [])
  ])

  const steps = (token: Token) =>
    BREAKPOINT_ORDER.filter((name) => token.responsive?.[name] !== undefined)

  function layers(value: string): string[] {
    const parts: string[] = []
    let depth = 0
    let start = 0
    for (let index = 0; index < value.length; index += 1) {
      const char = value[index]
      if (char === '(') depth += 1
      else if (char === ')') depth -= 1
      else if (char === ',' && depth === 0) {
        parts.push(value.slice(start, index + 1).trim())
        start = index + 1
      }
    }
    parts.push(value.slice(start).trim())
    return props.sample === 'shadow' ? parts.filter(Boolean) : [value]
  }

  function isLive(token: Token, step: string): boolean {
    const map = token.responsive ?? {}
    const upTo = BREAKPOINT_ORDER.slice(0, BREAKPOINT_ORDER.indexOf(breakpoint.value) + 1)
    return [...upTo].reverse().find((name) => map[name] !== undefined) === step
  }
</script>

<template>
  <section
    :style="{ '--token-table-row-count': tokens.length + groups.length }"
    class="flex min-w-0 flex-col gap-(--spacing-sm) [content-visibility:auto] [contain-intrinsic-block-size:auto_calc(var(--token-table-row-count)*8.5rem)] md:[contain-intrinsic-block-size:auto_calc(var(--token-table-row-count)*5.25rem)]"
  >
    <div
      v-if="title"
      class="flex flex-col gap-(--spacing-2xs)"
    >
      <component
        :is="`h${headingLevel}`"
        :class="headingLevel === 2 ? 'text-heading-sm' : 'text-label-lg'"
        class="text-(--text-default)"
        >{{ title }}</component
      >
      <p
        v-if="description"
        class="text-body-sm text-(--text-muted)"
      >
        {{ description }}
      </p>
      <p
        v-if="usage"
        class="flex flex-col gap-(--spacing-2xs) text-body-sm text-(--text-default)"
      >
        <span>{{ usage.job }}</span>
        <span
          v-if="usage.usedBy"
          class="text-body-xs text-(--text-muted)"
          >{{ t.usedBy }}: <InlineCode :text="usage.usedBy"
        /></span>
      </p>
    </div>
    <DeferredRender
      :eager="!lazy"
      class="h-[calc(var(--token-table-row-count)*8.5rem)] md:h-[calc(var(--token-table-row-count)*5.25rem)]"
    >
      <Table
        bordered
        wrap-lines
        :aria-label="caption"
        class="@max-xl/table:[&_div:has(>table)]:w-full @max-xl/table:[&_td_:is(code,[dir=ltr],[class*=text-label-code])]:whitespace-normal!"
      >
        <Table.Header class="@max-xl/table:sr-only">
          <Table.Row>
            <Table.HeadCell
              v-for="column in columns"
              :key="column.id"
              :principal="column.id === 'name'"
              :grow="column.grow"
              :class="column.width"
              >{{ column.header }}</Table.HeadCell
            >
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <template
            v-for="(group, at) in groups"
            :key="at"
          >
            <Table.Row
              v-if="group.usage"
              data-group
            >
              <Table.Cell
                :grow="3"
                :aria-colspan="columns.length"
                class="bg-(--bg-canvas) @max-xl/table:basis-full!"
              >
                <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span class="text-label-md text-(--text-default)">{{ group.usage.job }}</span>
                  <span
                    v-if="group.usage.usedBy"
                    class="text-body-xs text-(--text-muted)"
                  >
                    {{ t.usedBy }}: <InlineCode :text="group.usage.usedBy" />
                  </span>
                </span>
              </Table.Cell>
            </Table.Row>
            <Table.Row
              v-for="row in group.tokens"
              :key="row.name"
              class="@max-xl/table:flex-wrap"
            >
              <Table.Cell
                v-if="sample !== 'none'"
                :grow="sampleColumn.grow"
                :class="sampleColumn.width"
              >
                <span
                  :data-fill="wide || null"
                  class="flex min-w-0 items-center gap-(--spacing-xs) data-[fill]:w-0 data-[fill]:grow"
                >
                  <TokenSample
                    :name="row.name"
                    :value="row.value"
                    :sample="sample"
                    :text="sampleText"
                    :paired="paired"
                  />
                  <MotionSample
                    v-if="sample === 'ease' || sample === 'animation'"
                    :name="row.name"
                    :value="row.value"
                    :sample="sample"
                  />
                </span>
              </Table.Cell>
              <Table.Cell
                principal
                class="min-w-52!"
              >
                <span
                  class="flex min-w-0 flex-col items-start gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-md)"
                >
                  <CopyText
                    :value="row.name"
                    size="small"
                    wrap-lines
                  />
                  <CopyText
                    v-if="tailwindClass(row.name, kind)"
                    :value="tailwindClass(row.name, kind)"
                    size="small"
                    wrap-lines
                  />
                </span>
              </Table.Cell>
              <Table.Cell
                :grow="valueColumn.grow"
                :class="valueColumn.width"
              >
                <span class="flex w-0 min-w-0 grow">
                  <span
                    v-if="row.dark"
                    class="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs)"
                  >
                    <span class="text-body-xs text-(--text-muted)">{{ t.light }}</span>
                    <span class="flex min-w-0 flex-col">
                      <code
                        v-for="layer in layers(row.value)"
                        :key="layer"
                        :title="row.value"
                        :data-layer="sample === 'shadow' || null"
                        class="min-w-0 truncate text-body-code-sm text-(--text-default) data-[layer]:whitespace-normal data-[layer]:wrap-anywhere"
                        >{{ layer }}</code
                      >
                    </span>
                    <span class="text-body-xs text-(--text-muted)">{{ t.dark }}</span>
                    <span class="flex min-w-0 flex-col">
                      <code
                        v-for="layer in layers(row.dark)"
                        :key="layer"
                        :title="row.dark"
                        :data-layer="sample === 'shadow' || null"
                        class="min-w-0 truncate text-body-code-sm text-(--text-default) data-[layer]:whitespace-normal data-[layer]:wrap-anywhere"
                        >{{ layer }}</code
                      >
                    </span>
                  </span>
                  <span
                    v-else-if="row.responsive"
                    class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
                  >
                    <code
                      v-if="kind === 'type'"
                      class="basis-full text-label-code-sm text-(--text-default)"
                      >{{ row.value }}</code
                    >
                    <span
                      v-for="step in steps(row)"
                      :key="step"
                      class="flex items-center gap-(--spacing-2xs)"
                    >
                      <span class="text-body-xs text-(--text-muted)">{{
                        step === '_' ? t.base : step
                      }}</span>
                      <code
                        :data-live="isLive(row, step) || null"
                        class="text-label-code-sm text-(--text-muted) data-[live]:text-(--text-default)"
                        >{{ row.responsive?.[step] }}</code
                      >
                      <Tag
                        v-if="isLive(row, step)"
                        :label="t.live"
                        variant="primary"
                        size="small"
                      />
                    </span>
                  </span>
                  <span
                    v-else
                    class="flex min-w-0 flex-col"
                  >
                    <code
                      v-for="layer in layers(row.value)"
                      :key="layer"
                      :title="row.value"
                      class="min-w-0 truncate text-body-code-sm text-(--text-default) data-[layer]:whitespace-normal data-[layer]:wrap-anywhere"
                      :data-layer="sample === 'shadow' || null"
                      >{{ layer }}</code
                    >
                  </span>
                </span>
              </Table.Cell>
              <Table.Cell
                key="usage"
                v-if="withUsage"
                :grow="3"
                :data-empty="!row.usage || null"
                class="@max-xl/table:basis-full! @max-xl/table:data-empty:sr-only!"
              >
                <span
                  v-if="row.usage"
                  class="flex w-0 min-w-0 grow flex-col gap-(--spacing-2xs)"
                >
                  <span class="text-body-sm text-(--text-default)">{{ row.usage.job }}</span>
                  <span
                    v-if="row.usage.usedBy"
                    class="text-body-xs text-(--text-muted)"
                  >
                    {{ t.usedBy }}: <InlineCode :text="row.usage.usedBy" />
                  </span>
                </span>
              </Table.Cell>
            </Table.Row>
          </template>
        </Table.Body>
      </Table>
    </DeferredRender>
  </section>
</template>
