<script setup lang="ts">
  import { useTranslate } from '../../../../../composables/use-translate'
  import * as en from '../../../../../locales/en'
  import IconButton from '../../../../action/icon-button/icon-button.vue'
  import type { PromptInputMenuOption } from '../../types'
  import { BAR_CLASS, FAVORITES, RAIL_CLASS } from '../lib/model-picker'

  defineOptions({ name: 'PromptInputModelRail' })

  interface Props {
    /** The providers to filter the models by. */
    providers: PromptInputMenuOption[]
    /** Test id of the owning model picker. */
    testId: string
  }

  defineProps<Props>()

  const activeKey = defineModel<string>('activeKey', { default: '' })

  const { t } = useTranslate({ promptInput: en.promptInput })

  function filterBy(value: string): void {
    activeKey.value = activeKey.value === value ? '' : value
  }

  const GROUP_CLASS =
    'flex shrink-0 flex-col items-center gap-(--spacing-2xs) border-e border-(--border-default) p-(--spacing-xs) ' +
    'max-sm:flex-row max-sm:overflow-x-auto max-sm:overscroll-x-none max-sm:border-e-0 max-sm:border-b'
</script>

<template>
  <div
    role="group"
    :aria-label="t('promptInput.providers')"
    :class="GROUP_CLASS"
  >
    <span class="relative inline-flex">
      <IconButton
        icon="az az-star-fill"
        :aria-label="t('promptInput.favorites')"
        :aria-pressed="activeKey === FAVORITES"
        :data-active="activeKey === FAVORITES || null"
        :data-testid="`${testId}__rail-favorites`"
        variant="ghost"
        size="medium"
        :class="RAIL_CLASS"
        @click="filterBy(FAVORITES)"
      />
      <span
        v-if="activeKey === FAVORITES"
        aria-hidden="true"
        :class="BAR_CLASS"
      />
    </span>
    <span
      v-for="provider in providers"
      :key="provider.value"
      class="relative inline-flex"
    >
      <IconButton
        :icon="provider.icon || 'az az-sparkles'"
        :aria-label="provider.label"
        :aria-pressed="activeKey === provider.value"
        :data-active="activeKey === provider.value || null"
        :data-testid="`${testId}__rail-provider`"
        variant="ghost"
        size="medium"
        :class="RAIL_CLASS"
        @click="filterBy(String(provider.value))"
      />
      <span
        v-if="activeKey === provider.value"
        aria-hidden="true"
        :class="BAR_CLASS"
      />
    </span>
  </div>
</template>
