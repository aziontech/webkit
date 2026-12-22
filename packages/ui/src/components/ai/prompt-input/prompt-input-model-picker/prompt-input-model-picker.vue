<script setup lang="ts">
  import { computed, defineAsyncComponent, ref, useAttrs } from 'vue'

  import Button from '../../../action/button/button.vue'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Input from '../../../input/input/input.vue'
  import Popover from '../../../overlay/popover/popover.vue'
  import PopoverContent from '../../../overlay/popover/popover-content/popover-content.vue'
  import PopoverTrigger from '../../../overlay/popover/popover-trigger/popover-trigger.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'
  import { usePromptInputContext } from '../composables/use-prompt-input-context'
  import type { PromptInputMenuOption } from '../types'
  import { usePromptInputModelPicker } from './composables/use-prompt-input-model-picker'
  import { FAVORITES, ROW_BUTTON_CLASS, ROW_CLASS, STAR_CLASS } from './lib/model-picker'
  import { iconClassOf } from './lib/model-picker-icons'
  import PromptInputModelRail from './parts/prompt-input-model-rail.vue'
  import PromptInputModelSettings from './parts/prompt-input-model-settings.vue'

  defineOptions({
    name: 'PromptInputModelPicker',
    inheritAttrs: false
  })

  export interface PromptInputModelPickerProps {
    /** The models to choose from, each with an optional provider, icon, shortcut or description. */
    models?: PromptInputMenuOption[]
    /** Providers shown as a filter rail at the inline start of the panel and as the sections of the phone dialog. */
    providers?: PromptInputMenuOption[]
    /** The modes of the chosen model, such as thinking level or reasoning effort. Empty hides the mode column. */
    modes?: PromptInputMenuOption[]
    /** Label of the mode column, such as `Thinking Level` or `Effort`. Empty uses the locale catalog (`Mode`). */
    modeLabel?: string
    /** A sentence at the top of the mode column that says what the modes trade off. */
    modeDescription?: string
    /** On/off settings drawn as switch rows under the modes, such as Ultracode or Fast mode. */
    toggles?: PromptInputMenuOption[]
  }

  const props = withDefaults(defineProps<PromptInputModelPickerProps>(), {
    models: () => [],
    providers: () => [],
    modes: () => [],
    modeLabel: '',
    modeDescription: '',
    toggles: () => []
  })

  /** The chosen model's value. */
  const model = defineModel<string>({ default: '' })
  /** The chosen mode's value. */
  const mode = defineModel<string>('mode', { default: '' })
  /** Values of the starred models; the star at the top of the provider rail shows only these. */
  const favoriteKeys = defineModel<string[]>('favoriteKeys', { default: () => [] })
  /** Values of the toggles that are on. */
  const toggleKeys = defineModel<string[]>('toggleKeys', { default: () => [] })

  defineSlots<{
    /** A bar under the panel's columns, such as a speed toggle or an access-mode picker. */
    footer(): unknown
  }>()

  const attrs = useAttrs()
  const { disabled } = usePromptInputContext()

  const ModelDialog = defineAsyncComponent(() => import('../parts/prompt-input-model-dialog.vue'))

  const listEl = ref<HTMLElement | null>(null)

  const {
    t,
    open,
    dialogOpen,
    dialogMounted,
    query,
    activeProvider,
    setActiveProvider,
    setOpen,
    setDialogOpen,
    setQuery,
    shortcutsEnabled,
    favoriteShortcut,
    modelLabel,
    modelIcon,
    modeTitle,
    modeName,
    triggerName,
    filteredModels,
    showSettings,
    iconOf,
    isFavorite,
    favoriteAction,
    favoriteName,
    toggleFavorite,
    onRowKeydown,
    openDialog
  } = usePromptInputModelPicker(props, model, mode, favoriteKeys, listEl)

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'prompt-input-model-picker'
  )
</script>

<template>
  <IconButton
    data-slot="prompt-input-model-picker"
    v-bind="$attrs"
    :icon="modelIcon || 'az az-sparkles'"
    :aria-label="triggerName"
    aria-haspopup="dialog"
    :aria-expanded="dialogOpen"
    variant="ghost"
    size="small"
    :disabled="disabled || models.length === 0"
    :data-testid="`${testId}__compact`"
    class="@2xl/prompt-input:hidden in-data-[slot=prompt-input-footer]:order-first"
    @click="openDialog"
  />
  <ModelDialog
    v-if="dialogMounted"
    :open="dialogOpen"
    @update:open="setDialogOpen"
    v-model="model"
    v-model:mode="mode"
    v-model:favorite-keys="favoriteKeys"
    v-model:toggle-keys="toggleKeys"
    :models="models"
    :providers="providers"
    :modes="modes"
    :mode-label="modeTitle"
    :mode-description="modeDescription"
    :toggles="toggles"
    :test-id="testId"
  >
    <template
      v-if="$slots['footer']"
      #footer
    >
      <slot name="footer" />
    </template>
  </ModelDialog>
  <Popover
    :open="open"
    @update:open="setOpen"
    class="@max-2xl/prompt-input:hidden in-data-[slot=prompt-input-footer]:ms-auto"
    side="top"
    align="end"
    :size="showSettings || providers.length ? 'large' : 'medium'"
    :disabled="disabled || models.length === 0"
  >
    <PopoverTrigger>
      <Button
        v-bind="$attrs"
        variant="ghost"
        size="small"
        icon="az az-chevron-down"
        icon-position="trailing"
        aria-haspopup="dialog"
        :aria-label="triggerName"
        :disabled="disabled || models.length === 0"
        :data-testid="testId"
        data-slot="prompt-input-model-picker"
        class="max-w-full min-w-0"
      >
        <i
          :class="iconClassOf(modelIcon || 'az az-sparkles', 'text-(--text-default)')"
          aria-hidden="true"
        />
        <span class="truncate">{{ modelLabel }}</span>{{ modeName ? ' ' : ''
        }}<span
          v-if="modeName"
          class="truncate text-(--text-muted)"
          >{{ modeName }}</span
        >
      </Button>
    </PopoverTrigger>
    <PopoverContent :data-testid="`${testId}__panel`">
      <div class="flex min-h-72 max-sm:flex-col">
        <PromptInputModelRail
          v-if="providers.length"
          :active-key="activeProvider"
          @update:active-key="setActiveProvider"
          :providers="providers"
          :test-id="testId"
        />
        <div class="flex min-w-0 flex-1 flex-col">
          <div
            class="flex h-(--height-bar-md) shrink-0 items-center border-b border-(--border-default) px-(--spacing-xs)"
          >
            <Input
              :model-value="query"
              @update:model-value="setQuery"
              class="w-full"
              role="searchbox"
              size="small"
              :placeholder="t('promptInput.searchModels')"
              :aria-label="t('promptInput.searchModels')"
              :data-testid="`${testId}__search`"
              autocomplete="off"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>
          </div>
          <ul
            ref="listEl"
            :aria-label="t('promptInput.model')"
            :data-testid="`${testId}__list`"
            class="m-0 flex max-h-72 flex-1 list-none flex-col gap-0.5 overflow-y-auto p-(--spacing-xs)"
          >
            <li
              v-for="option in filteredModels"
              :key="option.value"
              :data-selected="option.value === model || null"
              :data-testid="`${testId}__option`"
              :class="ROW_CLASS"
            >
              <Button
                variant="ghost"
                size="medium"
                :aria-pressed="option.value === model"
                :aria-keyshortcuts="favoriteShortcut"
                :data-autofocus="option.value === model || null"
                :class="ROW_BUTTON_CLASS"
                @click="model = String(option.value)"
                @keydown="onRowKeydown($event, option)"
              >
                <i
                  v-if="iconOf(option)"
                  :class="iconClassOf(iconOf(option), 'text-(--text-muted)')"
                  aria-hidden="true"
                />
                <span class="min-w-0 flex-1 truncate text-start">{{ option.label }}</span>
                <i
                  v-if="option.value === model"
                  class="az az-check shrink-0 text-body-sm text-(--text-default)"
                  aria-hidden="true"
                />
              </Button>
              <LazyTooltip :content="favoriteAction(option)">
                <IconButton
                  :icon="isFavorite(option) ? 'az az-star-fill' : 'az az-star'"
                  :aria-label="favoriteName(option)"
                  :aria-pressed="isFavorite(option)"
                  :data-active="isFavorite(option) || null"
                  :data-testid="`${testId}__favorite`"
                  variant="ghost"
                  size="small"
                  :class="STAR_CLASS"
                  @click="toggleFavorite(option)"
                />
              </LazyTooltip>
              <span
                v-if="option.shortcut && shortcutsEnabled"
                class="ms-(--spacing-2xs) shrink-0 text-body-code-sm text-(--text-muted) pointer-coarse:hidden"
                >{{ option.shortcut }}</span
              >
              <span
                v-else-if="option.description"
                class="ms-(--spacing-2xs) min-w-0 max-w-36 flex-[100_100_0%] truncate text-body-xs text-(--text-muted)"
              >
                {{ option.description }}
              </span>
            </li>
            <li
              v-if="!filteredModels.length"
              class="px-(--spacing-sm) py-(--spacing-md) text-center text-body-xs text-(--text-muted)"
            >
              {{
                activeProvider === FAVORITES && !favoriteKeys.length
                  ? t('promptInput.noFavorites')
                  : t('promptInput.noMatch')
              }}
            </li>
          </ul>
        </div>
        <PromptInputModelSettings
          v-if="showSettings"
          v-model:mode="mode"
          v-model:toggle-keys="toggleKeys"
          :modes="modes"
          :toggles="toggles"
          :mode-title="modeTitle"
          :mode-description="modeDescription"
          :model-label="modelLabel"
          :test-id="testId"
        />
      </div>
      <div
        v-if="$slots['footer']"
        :data-testid="`${testId}__footer`"
        class="flex flex-wrap items-center gapx-(--spacing-xs) bar-md border-t border-(--border-default) px-(--spacing-xs) bar-md [&>:last-child:not(:first-child)]:ms-auto"
      >
        <slot name="footer" />
      </div>
    </PopoverContent>
  </Popover>
</template>
