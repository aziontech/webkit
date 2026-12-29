<script setup lang="ts">
  import Button from '../../../../action/button/button.vue'
  import type { PromptInputMenuOption } from '../../types'
  import { ITEM_CLASS } from '../lib/model-picker'

  defineOptions({ name: 'PromptInputModelSettings' })

  interface Props {
    /** The modes of the chosen model. */
    modes: PromptInputMenuOption[]
    /** Label of the mode column. */
    modeTitle: string
    /** Label of the chosen model, shown beside the mode title. */
    modelLabel: string
    /** Test id of the owning model picker. */
    testId: string
  }

  defineProps<Props>()

  const mode = defineModel<string>('mode', { default: '' })
</script>

<template>
  <div
    :data-testid="`${testId}__settings`"
    class="flex w-44 shrink-0 flex-col border-s border-(--border-default) max-sm:w-full max-sm:border-s-0 max-sm:border-t"
  >
    <div
      class="flex min-h-(--height-bar-md) shrink-0 flex-col justify-center border-b border-(--border-default) px-(--spacing-sm)"
    >
      <span class="text-label-sm text-(--text-muted)">{{ modeTitle }}</span>
      <span
        :data-testid="`${testId}__settings-model`"
        class="text-body-xs text-(--text-muted)"
        >{{ modelLabel }}</span
      >
    </div>
    <ul
      :aria-label="modeTitle"
      class="m-0 flex list-none flex-col gap-0.5 p-(--spacing-xs)"
    >
      <li
        v-for="option in modes"
        :key="option.value"
      >
        <Button
          variant="ghost"
          size="medium"
          :aria-pressed="option.value === mode"
          :data-selected="option.value === mode || null"
          :data-testid="`${testId}__mode`"
          :class="ITEM_CLASS"
          @click="mode = String(option.value)"
        >
          <span class="min-w-0 flex-1 text-start">{{ option.label }}</span>
          <i
            v-if="option.value === mode"
            class="az az-check shrink-0 text-body-sm text-(--text-default)"
            aria-hidden="true"
          />
        </Button>
      </li>
    </ul>
  </div>
</template>
