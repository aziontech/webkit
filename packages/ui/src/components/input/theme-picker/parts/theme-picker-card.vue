<script setup lang="ts">
  import { computed } from 'vue'

  import { onNativeRadioKeydown } from '../../../../utils/radio-list'
  import { useRadioGroupContext } from '../../radio-group/composables/use-radio-group-context'

  defineOptions({
    name: 'ThemePickerCard',
    inheritAttrs: false
  })

  export interface ThemePickerCardProps {
    /** The mode this card chooses. */
    value: 'light' | 'dark' | 'system'
    /** The visible name of the mode, also the radio's name. */
    label: string
  }

  const props = defineProps<ThemePickerCardProps>()

  const ctx = useRadioGroupContext()

  const checked = computed(() => ctx.value.value === props.value)
  const layers = computed(() =>
    props.value === 'system' ? (['light', 'dark'] as const) : ([props.value] as const)
  )

  const choose = () => {
    if (!ctx.disabled.value) ctx.select(props.value)
  }

  const CARD_CLASS =
    'group/theme-card relative flex min-w-0 flex-1 basis-0 cursor-pointer flex-col gap-(--spacing-xs) rounded-(--shape-button) border ' +
    'border-(--border-default) bg-(--bg-surface) p-(--spacing-2xs) transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'hover:bg-(--bg-hover) has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ring-color) has-[:focus-visible]:ring-offset-1 ' +
    'has-[:focus-visible]:ring-offset-(--bg-canvas) data-[checked]:border-(--border-selected) data-[checked]:bg-(--bg-selected) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:bg-(--bg-surface) ' +
    'data-[checked]:data-[disabled]:hover:bg-(--bg-selected)'

  const PREVIEW_CLASS =
    'flex aspect-[16/10] w-full overflow-hidden rounded-(--shape-control) border border-(--border-default) bg-(--bg-canvas) data-[layer=overlay]:absolute ' +
    'data-[layer=overlay]:inset-0 data-[layer=overlay]:[clip-path:inset(0_0_0_50%)] rtl:data-[layer=overlay]:[clip-path:inset(0_50%_0_0)]'
</script>

<template>
  <label
    data-slot="theme-picker-card"
    :data-value="value"
    :data-checked="checked || undefined"
    :data-disabled="ctx.disabled.value || undefined"
    :data-testid="`${ctx.testId.value}__item`"
    :class="CARD_CLASS"
  >
    <input
      type="radio"
      :name="ctx.name.value"
      :value="value"
      :checked="checked"
      :disabled="ctx.disabled.value"
      :data-testid="`${ctx.testId.value}__control`"
      class="absolute inset-0 size-full cursor-pointer appearance-none rounded-[inherit] opacity-0 disabled:cursor-not-allowed"
      @change="choose"
      @keydown="onNativeRadioKeydown"
    />
    <span
      aria-hidden="true"
      class="pointer-events-none relative block w-full"
    >
      <span
        v-for="(theme, index) in layers"
        :key="theme"
        :data-theme="theme"
        :data-layer="index ? 'overlay' : 'base'"
        :class="PREVIEW_CLASS"
      >
        <span
          class="flex w-1/4 flex-col gap-1 border-e border-(--border-default) bg-(--bg-surface) p-1"
        >
          <span class="h-1 w-3/4 rounded-full bg-(--primary)" />
          <span class="h-1 w-full rounded-full bg-(--border-default)" />
          <span class="h-1 w-2/3 rounded-full bg-(--border-default)" />
          <span class="h-1 w-full rounded-full bg-(--border-default)" />
        </span>
        <span class="flex flex-1 flex-col gap-1 p-1.5">
          <span class="h-1.5 w-1/2 rounded-full bg-(--text-muted)" />
          <span class="h-1 w-full rounded-full bg-(--border-default)" />
          <span class="h-1 w-5/6 rounded-full bg-(--border-default)" />
          <span class="mt-auto flex justify-end">
            <span class="h-2 w-1/4 rounded-full bg-(--primary)" />
          </span>
        </span>
      </span>
    </span>
    <span
      class="flex min-w-0 items-center justify-between gap-(--spacing-2xs) px-(--spacing-2xs) pb-(--spacing-2xs)"
    >
      <span
        class="min-w-0 truncate text-label-sm text-(--text-default)"
        :data-testid="`${ctx.testId.value}__label`"
        >{{ label }}</span
      >
      <i
        v-if="checked"
        class="az az-check shrink-0 text-label-sm leading-none text-(--text-default)"
        aria-hidden="true"
        :data-testid="`${ctx.testId.value}__check`"
      />
    </span>
  </label>
</template>
