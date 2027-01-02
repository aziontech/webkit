<script setup lang="ts">
  import { computed, inject } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import { AttributeEditorInjectionKey } from '../injection-key'
  import type { AttributeEditorJoin } from '../types'

  defineOptions({ name: 'AttributeEditorConnector', inheritAttrs: false })

  const props = defineProps<{ word: AttributeEditorJoin | 'if'; toggle: boolean }>()

  const emit = defineEmits<{ toggle: [event: MouseEvent] }>()

  const ctx = inject(AttributeEditorInjectionKey)
  if (!ctx) throw new Error('AttributeEditorConnector must be used inside AttributeEditor.')
  const { testId } = ctx
  const { t } = useTranslate({ attributeEditor: en.attributeEditor })

  const text = computed(() => t(`attributeEditor.${props.word}`))
  const label = computed(() => t('attributeEditor.changeCombinator', { word: text.value }))
  const interactive = computed(() => props.toggle && props.word !== 'if' && !ctx.props.disabled)

  const CHIP_CLASS =
    'inline-flex h-6 items-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-xs) text-label-sm text-(--text-muted)'

  const IF_CLASS = 'inline-flex h-6 items-center text-label-sm text-(--text-muted)'

  const BUTTON_CLASS =
    'relative inline-flex h-6 cursor-pointer items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) ps-(--spacing-xs) pe-(--spacing-2xs) ' +
    'text-label-sm text-(--text-default) transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'hover:border-(--border-strong) hover:bg-(--bg-hover) active:bg-(--bg-active) focus-ring-offset'
</script>

<template>
  <LazyTooltip
    v-if="interactive"
    :content="label"
  >
    <button
      type="button"
      :class="BUTTON_CLASS"
      :aria-label="label"
      :data-join="word"
      :data-testid="`${testId}__join`"
      @click="emit('toggle', $event)"
    >
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
      />
      <span aria-hidden="true">{{ text }}</span>
      <i
        class="az az-refresh text-(--text-muted)"
        aria-hidden="true"
      />
    </button>
  </LazyTooltip>
  <span
    v-else
    aria-hidden="true"
    :class="word === 'if' ? IF_CLASS : CHIP_CLASS"
    :data-join="word === 'if' ? undefined : word"
    :data-testid="word === 'if' ? `${testId}__if` : `${testId}__connector`"
    >{{ text }}</span
  >
</template>
