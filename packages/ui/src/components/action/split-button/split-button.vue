<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { directionalIconClass } from '../../../utils/directional-icons'
  import DropdownMenu from '../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuTrigger from '../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import Button from '../button/button.vue'
  import IconButton from '../icon-button/icon-button.vue'

  export type SplitButtonVariant = 'primary' | 'secondary' | 'outline'
  export type SplitButtonSize = 'small' | 'medium' | 'large'

  export interface SplitButtonItem {
    /** Visible label of the action row. */
    label: string
    /** Identifier emitted with item-click; falls back to the label when omitted. */
    value?: string
    /** Azion icon class for the action's leading icon. */
    icon?: string
    /** Disables the action row. */
    disabled?: boolean
  }

  defineOptions({
    name: 'SplitButton',
    inheritAttrs: false
  })

  export interface SplitButtonProps {
    /** Visible label text on the primary command button. */
    label?: string
    /** Azion icon class for the primary button's leading icon. */
    icon?: string
    /** Actions rendered as rows in the attached overlay menu. */
    items?: SplitButtonItem[]
    /** Visual variant applied to both joined segments. */
    variant?: SplitButtonVariant
    /** Size token; affects height, padding, and typography. */
    size?: SplitButtonSize
    /** Disables both segments and prevents the menu from opening. */
    disabled?: boolean
    /** Shows a spinner on the primary button and takes the disabled status: both segments are disabled and the menu cannot open while it resolves. */
    loading?: boolean
    /** When true, selecting a menu action updates the primary button label and icon to mirror that action and marks it as selected in the menu. */
    updateLabelOnSelect?: boolean
    /** Why the actions are unavailable. While `disabled`, both segments stay focusable and carry this text as their description, shown by the browser on hover. */
    disabledReason?: string
  }

  const props = withDefaults(defineProps<SplitButtonProps>(), {
    label: '',
    icon: '',
    items: () => [],
    variant: 'primary',
    size: 'large',
    disabled: false,
    loading: false,
    updateLabelOnSelect: false,
    disabledReason: ''
  })

  const emit = defineEmits<{
    click: [event: MouseEvent, item: SplitButtonItem | null]
    'item-click': [event: MouseEvent | KeyboardEvent, item: SplitButtonItem]
  }>()

  /** Value of the menu action the primary button mirrors when `updateLabelOnSelect` is set (v-model:selected-key); null shows the default label. */
  const selectedValue = defineModel<string | null>('selectedKey', { default: null })

  defineSlots<{
    /** Content drawn after the primary label, inside the primary button (a `Kbd` hint for its shortcut). */
    trailing?(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ splitButton: en.splitButton })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'split-button')

  const describedBy = computed(() =>
    typeof attrs['aria-describedby'] === 'string' ? attrs['aria-describedby'] : undefined
  )
  const keyShortcuts = computed(() =>
    typeof attrs['aria-keyshortcuts'] === 'string' ? attrs['aria-keyshortcuts'] : undefined
  )
  const wrapperAttrs = computed(() => {
    const { 'aria-describedby': _describedBy, 'aria-keyshortcuts': _keyShortcuts, ...rest } = attrs
    return rest
  })

  function optionValue(item: SplitButtonItem): string {
    return item.value ?? item.label
  }

  const actions = computed(() => props.items)

  const selectedItem = computed(() => {
    if (!props.updateLabelOnSelect || selectedValue.value === null) return null
    return actions.value.find((entry) => optionValue(entry) === selectedValue.value) ?? null
  })

  const displayLabel = computed(() => selectedItem.value?.label ?? props.label)

  const displayIcon = computed(() =>
    selectedItem.value ? (selectedItem.value.icon ?? '') : props.icon
  )

  function isItemSelected(item: SplitButtonItem): boolean {
    return props.updateLabelOnSelect && optionValue(item) === selectedValue.value
  }

  const toggleAriaLabel = computed(() =>
    displayLabel.value
      ? t('splitButton.moreActionsFor', { label: displayLabel.value })
      : t('splitButton.moreActions')
  )

  function onPrimaryClick(event: MouseEvent) {
    emit('click', event, selectedItem.value)
  }

  function onSelect(event: MouseEvent | KeyboardEvent, value: string | number) {
    const item = actions.value.find((entry) => optionValue(entry) === String(value))

    if (item) {
      if (props.updateLabelOnSelect) {
        selectedValue.value = optionValue(item)
      }
      emit('item-click', event, item)
    }
  }
</script>

<template>
  <div
    data-slot="split-button"
    v-bind="wrapperAttrs"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :data-disabled="disabled || null"
    :data-loading="loading || null"
    class="relative inline-flex w-fit"
  >
    <DropdownMenu
      side="bottom"
      align="start"
      :disabled="disabled || loading"
      :data-testid="`${testId}__menu`"
      @select="onSelect"
    >
      <div
        data-slot="dropdown-menu-anchor"
        class="inline-flex w-fit items-stretch [&_[data-slot=touch-target]]:inset-x-0"
      >
        <Button
          :label="displayLabel"
          :icon="displayIcon"
          :variant="variant"
          :size="size"
          :disabled="disabled || selectedItem?.disabled"
          :loading="loading"
          :disabled-reason="disabled ? disabledReason : ''"
          :aria-describedby="describedBy"
          :aria-keyshortcuts="keyShortcuts"
          :data-testid="`${testId}__primary`"
          class="rounded-e-none! focus-visible:z-1"
          @click="onPrimaryClick"
        >
          <span
            v-if="displayLabel"
            data-slot="label"
            class="min-w-0 overflow-x-clip text-ellipsis"
            >{{ displayLabel }}</span
          >
          <slot name="trailing" />
        </Button>

        <DropdownMenuTrigger
          :data-testid="`${testId}__toggle`"
          class="data-[disabled]:opacity-100"
        >
          <IconButton
            icon="az az-chevron-down"
            :aria-label="toggleAriaLabel"
            :variant="variant"
            :size="size"
            :disabled="disabled"
            :disabled-reason="disabledReason"
            :aria-describedby="describedBy"
            :data-testid="`${testId}__more`"
            class="rounded-s-none! -ms-px border-s border-(--border-default) data-[inert]:border-(--border-muted) focus-visible:z-1 pointer-coarse:min-w-11"
          />
        </DropdownMenuTrigger>
      </div>

      <DropdownMenuGroup>
        <DropdownMenuItem
          v-for="(item, index) in actions"
          :key="`${optionValue(item)}-${index}`"
          :value="optionValue(item)"
          :label="item.label"
          :disabled="item.disabled"
          :selected="isItemSelected(item)"
          :data-testid="`${testId}__item-${index}`"
        >
          <template
            v-if="item.icon"
            #leading
          >
            <i
              :class="[item.icon, directionalIconClass(item.icon)]"
              class="text-[length:inherit] leading-none"
              aria-hidden="true"
            />
          </template>
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenu>
  </div>
</template>
