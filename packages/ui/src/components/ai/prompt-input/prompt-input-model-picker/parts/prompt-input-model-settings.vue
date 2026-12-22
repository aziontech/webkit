<script setup lang="ts">
  import { useId } from 'vue'

  import Button from '../../../../action/button/button.vue'
  import Switch from '../../../../input/switch/switch.vue'
  import { toggleKey } from '../../lib/favorite-keys'
  import type { PromptInputMenuOption } from '../../types'
  import { ITEM_CLASS, NOTE_CLASS } from '../lib/model-picker'

  defineOptions({ name: 'PromptInputModelSettings' })

  interface Props {
    /** The modes of the chosen model. */
    modes: PromptInputMenuOption[]
    /** On/off settings drawn as switch rows under the modes. */
    toggles: PromptInputMenuOption[]
    /** Label of the mode column. */
    modeTitle: string
    /** A sentence at the top of the mode column. */
    modeDescription: string
    /** Label of the chosen model, shown beside the mode title. */
    modelLabel: string
    /** Test id of the owning model picker. */
    testId: string
  }

  defineProps<Props>()

  const mode = defineModel<string>('mode', { default: '' })
  const toggleKeys = defineModel<string[]>('toggleKeys', { default: () => [] })

  const uid = useId()

  function setToggle(option: PromptInputMenuOption, on: boolean): void {
    if (toggleKeys.value.includes(option.value) !== on)
      toggleKeys.value = toggleKey(toggleKeys.value, String(option.value))
  }
</script>

<template>
  <div
    :data-testid="`${testId}__settings`"
    class="flex w-48 shrink-0 flex-col border-s border-(--border-default) max-sm:w-full max-sm:border-s-0 max-sm:border-t"
  >
    <template v-if="modes.length">
      <div
        class="flex h-(--height-bar-md) shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
      >
        <span class="shrink-0 text-label-sm whitespace-nowrap text-(--text-muted)">{{
          modeTitle
        }}</span>
        <span class="min-w-0 truncate text-body-xs text-(--text-muted)">{{ modelLabel }}</span>
      </div>
      <p
        v-if="modeDescription"
        :id="`${uid}-mode-description`"
        :data-testid="`${testId}__mode-description`"
        class="px-(--spacing-sm) pt-(--spacing-xs) text-body-xs text-(--text-muted)"
      >
        {{ modeDescription }}
      </p>
      <ul
        :aria-label="modeTitle"
        :aria-describedby="modeDescription ? `${uid}-mode-description` : undefined"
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
            <span class="shrink-0 text-start">{{ option.label }}</span>
            <span
              v-if="option.description"
              :data-severity="option.severity ?? 'neutral'"
              :class="NOTE_CLASS"
            >
              <i
                v-if="option.icon"
                :class="[option.icon, 'shrink-0']"
                aria-hidden="true"
              />
              <span class="truncate">{{ option.description }}</span>
            </span>
            <i
              v-if="option.value === mode"
              class="az az-check ms-auto shrink-0 text-body-sm text-(--text-default)"
              aria-hidden="true"
            />
          </Button>
        </li>
      </ul>
    </template>
    <ul
      v-if="toggles.length"
      :data-testid="`${testId}__toggles`"
      class="m-0 mt-auto flex list-none flex-col gap-0.5 border-t border-(--border-default) p-(--spacing-xs) first:mt-0 first:border-t-0"
    >
      <li
        v-for="option in toggles"
        :key="option.value"
      >
        <label
          :for="`${uid}-${option.value}-switch`"
          class="flex min-h-(--height-row-md) cursor-pointer items-center justify-between gap-(--spacing-xs) rounded-(--shape-control) px-(--spacing-xs) hover:bg-(--bg-hover)"
        >
          <span
            aria-hidden="true"
            class="min-w-0 truncate text-label-sm text-(--text-default)"
            >{{ option.label }}</span
          >
          <Switch
            :id="`${uid}-${option.value}-switch`"
            :model-value="toggleKeys.includes(option.value)"
            :aria-label="option.label"
            @update:model-value="setToggle(option, $event)"
          />
        </label>
      </li>
    </ul>
  </div>
</template>
