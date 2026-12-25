<script setup lang="ts">
  import { computed, inject, onMounted, ref } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { FlowDiagramPendingInjectionKey } from '../injection-key'
  import { rankColumns } from '../lib/rank'
  import type { FlowDiagramNodeData } from '../types'

  defineOptions({ name: 'FlowDiagramPending' })

  const props = defineProps<{
    /** Why the map could not load; the steps then stay as a plain list. */
    error?: Error
  }>()

  const diagram = inject(FlowDiagramPendingInjectionKey)
  const { t } = useTranslate({ flowDiagram: en.flowDiagram })

  const edges = computed(() => diagram?.props.edges ?? [])
  const columns = computed(() => rankColumns(diagram?.props.nodes ?? [], edges.value))
  const boxEl = ref<HTMLElement | null>(null)
  const fits = ref(true)
  const row = computed(() => {
    if (props.error) return false
    const mode = diagram?.orientation.value
    return mode === 'horizontal' || (mode === 'responsive' && fits.value)
  })

  const CARD_WIDTH = diagram?.props.uniform ? 240 : 224
  const FIT_MIN = 0.8
  const WIDE_ROW = 1024

  onMounted(() => {
    const box = boxEl.value
    if (!box) return
    const gap = Number.parseFloat(getComputedStyle(box).columnGap) || 0
    const count = columns.value.length
    const width = count * CARD_WIDTH + (count - 1) * gap
    fits.value = width * FIT_MIN <= box.clientWidth || box.clientWidth >= WIDE_ROW
  })

  const kindOf = (node: FlowDiagramNodeData): string =>
    node.title || node.bindable ? (node.eyebrow ?? '') : ''
  const nameOf = (node: FlowDiagramNodeData): string =>
    node.title || (node.bindable ? '—' : node.eyebrow || node.id)
  const statusOf = (node: FlowDiagramNodeData): string =>
    node.status || (node.bindable && !node.title ? t('flowDiagram.notBound') : '')
  const hasIcon = (node: FlowDiagramNodeData): boolean => Boolean(node.icon || node.type)
  const rowsOf = (node: FlowDiagramNodeData): number => {
    if (props.error) return 0
    const links = !row.value && edges.value.some((edge) => edge.from === node.id)
    return Number(Boolean(links)) + Number(Boolean(node.message || node.fields?.length))
  }

  const BOX_CLASS =
    'mx-auto flex w-full max-w-(--container-xl) flex-col gap-(--spacing-sm) ' +
    'group-data-[row]/pending:max-w-none group-data-[row]/pending:flex-row group-data-[row]/pending:justify-center ' +
    'group-data-[row]/pending:gap-(--spacing-2xl) group-data-[row]/pending:data-[align=center]:items-center'

  const COLUMN_CLASS =
    'm-0 flex min-w-0 list-none flex-col gap-(--spacing-sm) p-0 group-data-[row]/pending:w-(--size-56) ' +
    'group-data-[uniform]/pending:group-data-[row]/pending:w-(--size-60) group-data-[row]/pending:gap-(--spacing-lg)'
</script>

<template>
  <div
    :data-row="row || null"
    :data-uniform="diagram?.props.uniform || null"
    :data-controls="diagram?.props.showControls || null"
    :data-testid="`${diagram?.testId.value}__pending`"
    class="group/pending w-full flex-1 overflow-hidden p-(--spacing-md) data-[controls]:pb-(--size-16) data-[controls]:data-[row]:pt-(--size-16) data-[controls]:data-[row]:pb-(--size-28)"
  >
    <div
      ref="boxEl"
      :data-align="diagram?.props.align"
      :class="BOX_CLASS"
    >
      <ul
        v-for="(column, index) in columns"
        :key="index"
        :class="COLUMN_CLASS"
      >
        <li
          v-for="node in column"
          :key="node.id"
          class="rounded-(--shape-card) border border-solid border-(--border-default) bg-(--bg-surface-raised) shadow-(--shadow-xs)"
        >
          <span
            v-if="hasIcon(node) || kindOf(node) || statusOf(node)"
            :data-icon="hasIcon(node) || null"
            class="flex min-h-8 data-[icon]:min-h-9 min-w-0 items-center justify-between gap-(--spacing-xs) px-(--spacing-md) pt-(--spacing-sm) text-label-sm text-(--text-muted)"
          >
            <bdi class="min-w-0 truncate">{{ kindOf(node) }}</bdi>
            <bdi class="shrink-0">{{ statusOf(node) }}</bdi>
          </span>
          <span
            class="flex min-h-11 items-center px-(--spacing-md) pt-(--spacing-2xs) pb-(--spacing-sm) first:pt-(--spacing-sm) text-label-md wrap-anywhere text-(--text-default) pointer-coarse:min-h-15"
          >
            <bdi>{{ nameOf(node) }}</bdi>
          </span>
          <span
            v-for="line in rowsOf(node)"
            :key="line"
            aria-hidden="true"
            class="block pointer-coarse:last:min-h-11 border-t border-solid border-(--border-muted) py-(--spacing-xs) text-label-sm"
            >&nbsp;</span
          >
        </li>
      </ul>
    </div>
  </div>
</template>
