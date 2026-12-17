<script setup lang="ts">
  import { computed, defineAsyncComponent, onMounted, ref, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
  import { isMac as platformIsMac } from '../../../../composables/use-menu-root/lib/command-keys'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import DropdownMenu from '../../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuSub from '../../../navigation/dropdown-menu/dropdown-menu-sub/dropdown-menu-sub.vue'
  import DropdownMenuSubContent from '../../../navigation/dropdown-menu/dropdown-menu-sub-content/dropdown-menu-sub-content.vue'
  import DropdownMenuSubTrigger from '../../../navigation/dropdown-menu/dropdown-menu-sub-trigger/dropdown-menu-sub-trigger.vue'
  import DropdownMenuTrigger from '../../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import { usePromptInputContext } from '../composables/use-prompt-input-context'
  import { toggleKey } from '../lib/favorite-keys'
  import PromptInputModeMenu from '../parts/prompt-input-mode-menu.vue'
  import PromptInputModelItem from '../parts/prompt-input-model-item.vue'
  import type { PromptInputMenuOption } from '../prompt-input.vue'

  defineOptions({
    name: 'PromptInputModelPicker',
    inheritAttrs: false
  })

  export interface PromptInputModelPickerProps {
    /** The models to choose from, each with an optional provider, icon, shortcut or description. */
    models?: PromptInputMenuOption[]
    /** Providers that title the groups of the More models sub-menu and the phone sheet. */
    providers?: PromptInputMenuOption[]
    /** The modes of the chosen model, such as thinking level or reasoning effort. Empty hides the mode sub-menu. */
    modes?: PromptInputMenuOption[]
    /** Label of the mode sub-menu, such as `Thinking Level` or `Effort`. Empty uses the locale catalog (`Mode`). */
    modeLabel?: string
    /** A sentence at the top of the mode sub-menu that says what the modes trade off. */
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
  /** Values of the starred models; the menu lists these first and moves the rest into More models. */
  const favoriteKeys = defineModel<string[]>('favoriteKeys', { default: () => [] })
  /** Values of the toggles that are on. */
  const toggleKeys = defineModel<string[]>('toggleKeys', { default: () => [] })

  defineSlots<{
    /** A bar under the menu, such as a speed toggle or an access-mode picker. */
    footer(): unknown
  }>()

  interface ModelGroup {
    key: string
    label: string
    items: PromptInputMenuOption[]
  }

  const attrs = useAttrs()
  const { t } = useTranslate({ promptInput: en.promptInput })
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { disabled } = usePromptInputContext()
  const { announce } = useAnnouncer()

  const ModelDrawer = defineAsyncComponent(() => import('../parts/prompt-input-model-drawer.vue'))

  const open = ref(false)
  const drawerOpen = ref(false)
  const drawerMounted = ref(false)
  const MODEL_PREFIX = 'model:'
  const MODE_PREFIX = 'mode:'
  const TOGGLE_PREFIX = 'toggle:'

  const layoutKeys = ref<string[]>([])
  const isMac = ref(false)
  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'prompt-input-model-picker'
  )
  const providerMap = computed<Map<string, PromptInputMenuOption>>(
    () => new Map(props.providers.map((item) => [item.value, item]))
  )
  const selectedModel = computed<PromptInputMenuOption | undefined>(() =>
    props.models.find((option) => option.value === model.value)
  )
  const modelLabel = computed<string>(() => selectedModel.value?.label ?? t('promptInput.model'))
  const modelIcon = computed<string>(() => (selectedModel.value ? iconOf(selectedModel.value) : ''))
  const modelIconClass = computed<string>(() => {
    const icon = modelIcon.value || 'az az-sparkles'
    return hasOwnColour(icon) ? `${icon} shrink-0` : `${icon} shrink-0 text-(--text-default)`
  })
  const modeName = computed<string>(
    () => props.modes.find((option) => option.value === mode.value)?.label ?? ''
  )
  const modeTitle = computed<string>(() => props.modeLabel || t('promptInput.mode'))
  const triggerName = computed<string>(() =>
    [modelLabel.value, modeName.value].filter(Boolean).join(', ')
  )
  const favoriteShortcut = computed<string | undefined>(() =>
    shortcutsEnabled.value ? (isMac.value ? 'Meta+D' : 'Control+D') : undefined
  )
  const pinnedModels = computed<PromptInputMenuOption[]>(() => {
    const starred = (open.value ? layoutKeys.value : favoriteKeys.value)
      .map((key) => props.models.find((item) => item.value === key))
      .filter((item): item is PromptInputMenuOption => item !== undefined)
    if (!starred.length) return props.models
    const current = selectedModel.value
    return current && !starred.includes(current) ? [...starred, current] : starred
  })
  const moreGroups = computed<ModelGroup[]>(() => {
    const rest = props.models.filter((item) => !pinnedModels.value.includes(item))
    const groups: ModelGroup[] = [
      ...props.providers.map((provider) => ({
        key: `provider:${provider.value}`,
        label: provider.label,
        items: rest.filter((item) => item.provider === provider.value)
      })),
      {
        key: 'other',
        label: '',
        items: rest.filter((item) => !item.provider || !providerMap.value.has(item.provider))
      }
    ]
    return groups.filter((group) => group.items.length > 0)
  })

  function iconOf(option: PromptInputMenuOption): string {
    return (
      option.icon || (option.provider ? (providerMap.value.get(option.provider)?.icon ?? '') : '')
    )
  }
  function hasOwnColour(icon: string): boolean {
    return icon.split(' ').some((name) => name === 'az-color' || name.startsWith('text-'))
  }

  function iconClassOf(option: PromptInputMenuOption): string {
    const icon = iconOf(option)
    return hasOwnColour(icon) ? icon : `${icon} text-(--text-muted)`
  }

  function showsShortcut(option: PromptInputMenuOption): boolean {
    return Boolean(option.shortcut) && shortcutsEnabled.value
  }

  function hintOf(option: PromptInputMenuOption): string {
    return showsShortcut(option) ? (option.shortcut ?? '') : (option.description ?? '')
  }

  function onSelect(_event: MouseEvent | KeyboardEvent, value: string | number): void {
    const key = String(value)
    if (key.startsWith(MODEL_PREFIX)) model.value = key.slice(MODEL_PREFIX.length)
    else if (key.startsWith(MODE_PREFIX)) mode.value = key.slice(MODE_PREFIX.length)
    else if (key.startsWith(TOGGLE_PREFIX))
      toggleKeys.value = toggleKey(toggleKeys.value, key.slice(TOGGLE_PREFIX.length))
  }

  function isFavorite(option: PromptInputMenuOption): boolean {
    return favoriteKeys.value.includes(option.value)
  }

  function toggleFavorite(option: PromptInputMenuOption): void {
    const adding = !isFavorite(option)
    favoriteKeys.value = toggleKey(favoriteKeys.value, String(option.value))
    announce(
      t(adding ? 'promptInput.favoriteAdded' : 'promptInput.favoriteRemoved', {
        model: option.label
      })
    )
  }

  function starTitle(option: PromptInputMenuOption): string {
    const action = isFavorite(option)
      ? t('promptInput.removeFavorite')
      : t('promptInput.addFavorite')
    if (!favoriteShortcut.value) return action
    return `${action} (${isMac.value ? '⌘D' : 'Ctrl+D'})`
  }

  function onItemKeydown(event: KeyboardEvent, option: PromptInputMenuOption): void {
    if (!shortcutsEnabled.value || event.altKey || event.shiftKey) return
    if (event.key.toLowerCase() !== 'd' || !(isMac.value ? event.metaKey : event.ctrlKey)) return
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(option)
  }

  watch(
    open,
    (isOpen) => {
      if (isOpen) layoutKeys.value = [...favoriteKeys.value]
    },
    { flush: 'sync' }
  )

  onMounted(() => {
    isMac.value = platformIsMac()
  })

  function openDrawer(): void {
    if (drawerMounted.value) drawerOpen.value = true
    else drawerMounted.value = true
  }

  const FOOTER_CLASS =
    '-mx-(--spacing-2xs) mt-(--spacing-xs) flex flex-wrap items-center gap-(--spacing-xs) border-t border-(--border-default) px-(--spacing-xs) ' +
    'pt-(--spacing-xs) [&>:last-child:not(:first-child)]:ms-auto'
</script>

<template>
  <Button
    v-bind="$attrs"
    :aria-label="`${t('promptInput.model')}: ${triggerName}`"
    aria-haspopup="dialog"
    :aria-expanded="drawerOpen"
    variant="ghost"
    size="small"
    :disabled="disabled || models.length === 0"
    :data-testid="`${testId}__compact`"
    data-slot="prompt-input-model-picker"
    class="max-w-full min-w-0 md:hidden in-data-[slot=prompt-input-footer]:order-first"
    @click="openDrawer"
  >
    <i
      :class="modelIconClass"
      aria-hidden="true"
    />
    <span class="truncate">{{ modelLabel }}</span>
    <template v-if="modeName">{{ ' ' }}</template>
    <span
      v-if="modeName"
      class="truncate text-(--text-muted)"
      >{{ modeName }}</span
    >
  </Button>
  <ModelDrawer
    v-if="drawerMounted"
    v-model:open="drawerOpen"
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
  </ModelDrawer>
  <DropdownMenu
    v-model:open="open"
    side="top"
    align="end"
    :disabled="disabled || models.length === 0"
    :data-testid="`${testId}__menu`"
    class="max-w-full min-w-0 max-md:hidden in-data-[slot=prompt-input-footer]:ms-auto"
    @select="onSelect"
  >
    <DropdownMenuTrigger>
      <Button
        v-bind="$attrs"
        variant="ghost"
        size="small"
        icon="az az-chevron-down"
        icon-position="trailing"
        :disabled="disabled || models.length === 0"
        :data-testid="testId"
        data-slot="prompt-input-model-picker"
        class="max-w-full min-w-0"
      >
        <i
          :class="modelIconClass"
          aria-hidden="true"
        />
        <span class="truncate">{{ modelLabel }}</span>
        <span
          v-if="modeName"
          class="truncate text-(--text-muted)"
          >{{ modeName }}</span
        >
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuGroup :label="t('promptInput.model')">
      <PromptInputModelItem
        v-for="option in pinnedModels"
        :key="option.value"
        :test-id="testId"
        :value="`${MODEL_PREFIX}${option.value}`"
        :label="option.label"
        :selected="option.value === model"
        :favorite="isFavorite(option)"
        :favorite-label="t('promptInput.favorite')"
        :icon-class="iconOf(option) ? iconClassOf(option) : ''"
        :hint="hintOf(option)"
        :shortcut="showsShortcut(option)"
        :star-title="starTitle(option)"
        :aria-keyshortcuts="favoriteShortcut"
        @keydown="onItemKeydown($event, option)"
        @favorite="toggleFavorite(option)"
      />
    </DropdownMenuGroup>
    <DropdownMenuGroup
      v-if="toggles.length && !modes.length"
      key="toggles"
    >
      <DropdownMenuItem
        v-for="option in toggles"
        :key="option.value"
        :value="`${TOGGLE_PREFIX}${option.value}`"
        :label="option.label"
        :description="option.description ?? ''"
        :selected="toggleKeys.includes(option.value)"
        type="switch"
      />
    </DropdownMenuGroup>
    <DropdownMenuGroup
      v-if="modes.length || moreGroups.length"
      key="menus"
    >
      <PromptInputModeMenu
        v-if="modes.length"
        key="mode"
        :test-id="testId"
        :modes="modes"
        :mode="mode"
        :mode-title="modeTitle"
        :mode-name="modeName"
        :mode-description="modeDescription"
        :toggles="toggles"
        :toggle-keys="toggleKeys"
        :mode-prefix="MODE_PREFIX"
        :toggle-prefix="TOGGLE_PREFIX"
      />
      <DropdownMenuSub
        v-if="moreGroups.length"
        key="more"
      >
        <DropdownMenuSubTrigger
          :label="t('promptInput.moreModels')"
          :data-testid="`${testId}__more`"
        />
        <DropdownMenuSubContent>
          <DropdownMenuGroup
            v-for="group in moreGroups"
            :key="group.key"
            :label="group.label"
          >
            <PromptInputModelItem
              v-for="option in group.items"
              :key="option.value"
              :test-id="testId"
              :value="`${MODEL_PREFIX}${option.value}`"
              :label="option.label"
              :selected="option.value === model"
              :favorite="isFavorite(option)"
              :favorite-label="t('promptInput.favorite')"
              :icon-class="iconOf(option) ? iconClassOf(option) : ''"
              :hint="hintOf(option)"
              :shortcut="showsShortcut(option)"
              :star-title="starTitle(option)"
              :aria-keyshortcuts="favoriteShortcut"
              @keydown="onItemKeydown($event, option)"
              @favorite="toggleFavorite(option)"
            />
          </DropdownMenuGroup>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuGroup>
    <template
      v-if="$slots['footer']"
      #footer
    >
      <div
        :data-testid="`${testId}__footer`"
        :class="FOOTER_CLASS"
      >
        <slot name="footer" />
      </div>
    </template>
  </DropdownMenu>
</template>
