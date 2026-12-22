<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'

  export type SuggestionGroupOrientation = 'horizontal' | 'vertical'
  export type SuggestionGroupVariant = 'outline' | 'ghost'

  export interface SuggestionGroupItem {
    /** Stable identity, returned in `select`. */
    id: string
    /** The prompt as the reader would say it, under 72 characters. */
    label: string
    /** Azion icon class drawn before the label; most prompts need none, so omit it unless the glyph tells prompts apart. */
    icon?: string
  }

  defineOptions({
    name: 'SuggestionGroup',
    inheritAttrs: false
  })

  export interface SuggestionGroupProps {
    /** Ideally up to three prompts, most likely first. */
    items?: SuggestionGroupItem[]
    /** Accessible name of the group. Empty uses the locale catalog (`Suggested prompts`). */
    ariaLabel?: string
    /** `horizontal` wraps chips in a row (follow-up questions under a response); `vertical` stacks them (support prompts on an empty conversation). */
    orientation?: SuggestionGroupOrientation
    /** `outline` draws each prompt as a framed chip; `ghost` draws a light list of muted text, for a drawer or a phone. */
    variant?: SuggestionGroupVariant
    /** Disables every prompt, while a response is being generated. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<SuggestionGroupProps>(), {
    items: () => [],
    ariaLabel: '',
    orientation: 'horizontal',
    variant: 'outline',
    disabled: false
  })

  const emit = defineEmits<{
    /** The reader chose a prompt; send it, or put it in the prompt input to edit first. */
    select: [event: MouseEvent, item: SuggestionGroupItem]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ suggestionGroup: en.suggestionGroup })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'suggestion-group'
  )

  function choose(event: MouseEvent, item: SuggestionGroupItem): void {
    if (props.disabled) return
    emit('select', event, item)
  }

  const ITEM_CLASS =
    'relative inline-flex min-h-(--height-control-lg) items-center gap-(--spacing-xs) rounded-(--shape-button) border border-(--border-default) ' +
    'bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] ' +
    'px-(--spacing-md) py-(--spacing-xs) text-start text-body-sm text-(--text-default) transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:not-disabled:border-(--border-strong) hover:not-disabled:bg-(--bg-selected) ' +
    'focus-ring-offset ' +
    'disabled:cursor-not-allowed disabled:text-(--text-disabled) ' +
    'data-[orientation=vertical]:w-full ' +
    'data-[variant=ghost]:border-transparent data-[variant=ghost]:bg-transparent data-[variant=ghost]:px-(--spacing-sm) data-[variant=ghost]:text-(--text-muted) ' +
    'data-[variant=ghost]:hover:not-disabled:border-transparent data-[variant=ghost]:hover:not-disabled:bg-(--bg-hover) data-[variant=ghost]:hover:not-disabled:text-(--text-default) '
</script>

<template>
  <div
    v-if="items.length"
    v-bind="$attrs"
    role="group"
    :aria-label="ariaLabel || t('suggestionGroup.label')"
    :data-testid="testId"
    data-slot="suggestion-group"
    :data-orientation="orientation"
    :data-variant="variant"
    :data-disabled="disabled || null"
    class="flex flex-wrap gap-(--spacing-xs) data-[orientation=vertical]:flex-col data-[variant=ghost]:gap-(--spacing-2xs) data-[orientation=vertical]:items-stretch"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      :disabled="disabled"
      :data-orientation="orientation"
      :data-variant="variant"
      :data-testid="`${testId}__item`"
      :class="ITEM_CLASS"
      @click="(event: MouseEvent) => choose(event, item)"
    >
      <i
        v-if="item.icon"
        :class="item.icon"
        class="shrink-0 text-(--text-muted)"
        aria-hidden="true"
      />
      <span dir="auto">{{ item.label }}</span>
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute inset-x-0 inset-y-[min(0rem,calc(50%-22px))] hidden pointer-coarse:block"
      />
    </button>
  </div>
</template>
