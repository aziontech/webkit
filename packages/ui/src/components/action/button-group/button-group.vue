<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue'

  import { logicalArrowKey, useDirection } from '../../../composables/use-direction'
  import { useElementListener } from '../../../composables/use-element-listener'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Spinner from '../../feedback/spinner/spinner.vue'
  import DropdownMenu from '../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuTrigger from '../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'
  import IconButton from '../icon-button/icon-button.vue'

  /** A plain icon action. */
  export interface ButtonGroupActionItem {
    type?: 'icon-button'
    /** Identifier emitted on `click`. */
    id: string
    /** Accessible name, tooltip and overflow label. */
    label: string
    /** Azion icon class. */
    icon: string
    disabled?: boolean
    /** Why the action is unavailable. While `disabled`, it stays focusable and carries this text as its description. */
    disabledReason?: string
    /** Shows a spinner and blocks activation while the action runs. */
    loading?: boolean
  }

  /** An on / off action; the consumer owns `pressed` and flips it on `toggle`. */
  export interface ButtonGroupToggleItem {
    type: 'toggle'
    id: string
    label: string
    icon: string
    /** Icon while pressed; defaults to `icon`. */
    pressedIcon?: string
    pressed?: boolean
    disabled?: boolean
    /** Why the toggle is unavailable. While `disabled`, it stays focusable and carries this text as its description. */
    disabledReason?: string
  }

  /** One option of a menu item. */
  export interface ButtonGroupMenuOption {
    /** Identifier emitted on `click`; unique across the group. */
    id: string
    label: string
    disabled?: boolean
    /** Why the option is unavailable. While `disabled`, it stays focusable and carries this text as its description. */
    disabledReason?: string
  }

  /** An icon that opens a menu of options. */
  export interface ButtonGroupMenuItem {
    type: 'menu'
    id: string
    label: string
    icon: string
    options: ButtonGroupMenuOption[]
    disabled?: boolean
    /** Why the menu is unavailable. While `disabled`, it stays focusable and carries this text as its description. */
    disabledReason?: string
  }

  export type ButtonGroupItem = ButtonGroupActionItem | ButtonGroupToggleItem | ButtonGroupMenuItem

  /** Visual variant of the group: `ghost` and `outline` style every button, `contained` frames them in one box with dividers between them. */
  export type ButtonGroupVariant = 'ghost' | 'outline' | 'contained'
  /** Size token of every button in the group. */
  export type ButtonGroupSize = 'small' | 'medium' | 'large'

  defineOptions({
    name: 'ButtonGroup',
    inheritAttrs: false
  })

  export interface ButtonGroupProps {
    /** Actions, toggles and menus, in reading order. */
    items?: ButtonGroupItem[]
    /** Accessible name of the toolbar; write it as the aria-label attribute. Leave it empty only when aria-labelledby names the toolbar. */
    ariaLabel?: string
    /** Visual variant: `ghost` or `outline` buttons, or `contained`, one framed box with dividers between the buttons. */
    variant?: ButtonGroupVariant
    /** Size token of every button. */
    size?: ButtonGroupSize
    /** Items shown as buttons; the rest go into the More actions menu. Unset shows every item. */
    visibleCount?: number
    /** Label of the overflow button. Empty uses the locale catalog (`More actions`). */
    overflowLabel?: string
  }

  const props = withDefaults(defineProps<ButtonGroupProps>(), {
    items: () => [],
    ariaLabel: '',
    variant: 'ghost',
    size: 'large',
    visibleCount: undefined,
    overflowLabel: ''
  })

  const emit = defineEmits<{
    click: [event: MouseEvent | KeyboardEvent, id: string]
    toggle: [event: MouseEvent | KeyboardEvent, detail: { id: string; pressed: boolean }]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ buttonGroup: en.buttonGroup })
  const rootEl = ref<HTMLElement | null>(null)
  const dir = useDirection(rootEl)
  const focusedId = ref<string | null>(null)

  const OVERFLOW_ID = '__overflow'

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'button-group')

  const rootAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'data-testid'))
  )

  const splitAt = computed(() =>
    props.visibleCount === undefined || props.visibleCount >= props.items.length
      ? props.items.length
      : Math.max(0, Math.floor(props.visibleCount))
  )

  const visibleItems = computed(() => props.items.slice(0, splitAt.value))
  const overflowItems = computed(() => props.items.slice(splitAt.value))
  const overflowSections = computed(() => {
    const sections: { key: string; label: string; items: ButtonGroupItem[] }[] = []
    for (const item of overflowItems.value) {
      if (isMenu(item)) {
        sections.push({ key: item.id, label: item.label, items: [item] })
        continue
      }
      const last = sections.at(-1)
      if (last && !last.label) last.items.push(item)
      else sections.push({ key: item.id, label: '', items: [item] })
    }
    return sections
  })

  const itemVariant = computed(() => (props.variant === 'contained' ? 'ghost' : props.variant))

  const overflowName = computed(() => props.overflowLabel || t('buttonGroup.moreActions'))

  const focusableIds = computed(() => {
    const ids = visibleItems.value
      .filter((item) => !item.disabled || item.disabledReason)
      .map((item) => item.id)
    if (overflowItems.value.length) ids.push(OVERFLOW_ID)
    return ids
  })

  const tabStopId = computed(() =>
    focusedId.value && focusableIds.value.includes(focusedId.value)
      ? focusedId.value
      : (focusableIds.value[0] ?? null)
  )

  const isToggle = (item: ButtonGroupItem): item is ButtonGroupToggleItem => item.type === 'toggle'
  const isMenu = (item: ButtonGroupItem): item is ButtonGroupMenuItem => item.type === 'menu'

  const isLoading = (item: ButtonGroupItem) =>
    !isToggle(item) && !isMenu(item) && Boolean(item.loading)

  const reasonOf = (item: ButtonGroupItem | ButtonGroupMenuOption) =>
    (item.disabled && item.disabledReason) || ''

  const tooltipOf = (item: ButtonGroupItem) =>
    reasonOf(item) ? `${item.label}: ${reasonOf(item)}` : item.label

  const iconOf = (item: ButtonGroupItem) =>
    isToggle(item) && item.pressed ? (item.pressedIcon ?? item.icon) : item.icon

  const activate = (event: MouseEvent | KeyboardEvent, item: ButtonGroupItem) => {
    if (item.disabled || isLoading(item)) return
    if (isToggle(item)) {
      emit('toggle', event, { id: item.id, pressed: !item.pressed })
      return
    }
    emit('click', event, item.id)
  }

  const onMenuSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    emit('click', event, String(value))
  }

  const onOverflowSelect = (event: MouseEvent | KeyboardEvent, value: string | number) => {
    const id = String(value)
    const item = overflowItems.value.find((entry) => entry.id === id)
    if (item) {
      activate(event, item)
      return
    }
    emit('click', event, id)
  }

  const controls = () =>
    Array.from(
      rootEl.value?.querySelectorAll<HTMLElement>('[data-slot="button-group-item"]') ?? []
    ).filter((el) => !el.hasAttribute('disabled'))

  const onFocusin = (event: FocusEvent) => {
    const id = (event.target as HTMLElement | null)
      ?.closest('[data-slot="button-group-item"]')
      ?.getAttribute('data-id')
    if (id) focusedId.value = id
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const list = controls()
    const current = list.indexOf(document.activeElement as HTMLElement)
    if (current < 0 || !list.length) return
    const key = logicalArrowKey(event.key, dir.value)
    let next = -1
    if (key === 'ArrowRight') next = (current + 1) % list.length
    else if (key === 'ArrowLeft') next = (current - 1 + list.length) % list.length
    else if (key === 'Home') next = 0
    else if (key === 'End') next = list.length - 1
    if (next < 0) return
    event.preventDefault()
    list[next]?.focus()
  }

  useElementListener(rootEl, 'keydown', onKeydown)

  const ROOT_CLASS =
    'inline-flex max-w-full min-w-0 flex-wrap items-center gap-(--spacing-2xs) ' +
    '[&_[data-slot=button-group-item]>[data-slot=touch-target]]:inset-x-0 pointer-coarse:[&_[data-slot=button-group-item]]:min-w-11 ' +
    'data-[variant=contained]:flex-nowrap data-[variant=contained]:gap-0 data-[variant=contained]:rounded-(--shape-button) ' +
    'data-[variant=contained]:border data-[variant=contained]:border-(--border-default) data-[variant=contained]:bg-(--bg-surface) ' +
    'data-[variant=contained]:data-[size=large]:h-(--height-control-lg) data-[variant=contained]:data-[size=medium]:h-(--height-control-md) ' +
    'data-[variant=contained]:data-[size=small]:h-(--height-control-sm) ' +
    'data-[variant=contained]:[&>*]:h-full data-[variant=contained]:[&>*]:rounded-none ' +
    'data-[variant=contained]:[&>*:not(:last-child)]:border-e data-[variant=contained]:[&>*:not(:last-child)]:border-(--border-default) ' +
    'data-[variant=contained]:[&>*:first-child]:rounded-s-[inherit] data-[variant=contained]:[&>*:last-child]:rounded-e-[inherit] ' +
    'data-[variant=contained]:[&_:where(:has([data-slot=button-group-item]))]:rounded-[inherit] ' +
    'data-[variant=contained]:[&_[data-slot=button-group-item]]:h-full data-[variant=contained]:[&_[data-slot=button-group-item]]:rounded-[inherit]'
</script>

<template>
  <div
    data-slot="button-group"
    ref="rootEl"
    v-bind="rootAttrs"
    role="toolbar"
    aria-orientation="horizontal"
    :aria-label="ariaLabel || undefined"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :class="ROOT_CLASS"
    @focusin="onFocusin"
  >
    <template
      v-for="item in visibleItems"
      :key="item.id"
    >
      <DropdownMenu
        v-if="isMenu(item)"
        side="bottom"
        align="end"
        :disabled="item.disabled"
        :data-testid="`${testId}__menu`"
        @select="onMenuSelect"
      >
        <Tooltip :content="tooltipOf(item)">
          <DropdownMenuTrigger class="data-[disabled]:opacity-100">
            <IconButton
              :icon="item.icon"
              :aria-label="item.label"
              :variant="itemVariant"
              :size="size"
              :disabled="item.disabled"
              :disabled-reason="reasonOf(item)"
              :tabindex="tabStopId === item.id ? 0 : -1"
              data-slot="button-group-item"
              :data-id="item.id"
              :data-testid="`${testId}__item`"
            />
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuGroup>
          <DropdownMenuItem
            v-for="option in item.options"
            :key="option.id"
            :value="option.id"
            :label="option.label"
            :disabled="option.disabled"
            :disabled-reason="reasonOf(option)"
          />
        </DropdownMenuGroup>
      </DropdownMenu>
      <Tooltip
        v-else
        :content="tooltipOf(item)"
      >
        <IconButton
          :icon="iconOf(item)"
          :aria-label="item.label"
          :aria-pressed="isToggle(item) ? Boolean(item.pressed) : undefined"
          :variant="itemVariant"
          :size="size"
          :disabled="item.disabled"
          :disabled-reason="reasonOf(item)"
          :loading="isLoading(item)"
          :tabindex="tabStopId === item.id ? 0 : -1"
          data-slot="button-group-item"
          :data-id="item.id"
          :data-pressed="isToggle(item) && item.pressed ? '' : undefined"
          :data-testid="`${testId}__item`"
          class="not-data-inert:data-variant:data-pressed:bg-(--bg-selected) forced-colors:data-pressed:outline-2 forced-colors:data-pressed:outline-[Highlight]"
          @click="activate($event, item)"
        />
      </Tooltip>
    </template>

    <DropdownMenu
      v-if="overflowItems.length"
      side="bottom"
      align="end"
      :data-testid="`${testId}__overflow`"
      @select="onOverflowSelect"
    >
      <Tooltip :content="overflowName">
        <DropdownMenuTrigger>
          <IconButton
            icon="az az-ellipsis"
            :aria-label="overflowName"
            :variant="itemVariant"
            :size="size"
            :tabindex="tabStopId === OVERFLOW_ID ? 0 : -1"
            data-slot="button-group-item"
            :data-id="OVERFLOW_ID"
            :data-testid="`${testId}__overflow-trigger`"
          />
        </DropdownMenuTrigger>
      </Tooltip>
      <DropdownMenuGroup
        v-for="section in overflowSections"
        :key="section.key"
        :label="section.label"
      >
        <template
          v-for="item in section.items"
          :key="item.id"
        >
          <template v-if="isMenu(item)">
            <DropdownMenuItem
              v-for="option in item.options"
              :key="option.id"
              :value="option.id"
              :label="option.label"
              :disabled="item.disabled || option.disabled"
              :disabled-reason="reasonOf(item) || reasonOf(option)"
            />
          </template>
          <DropdownMenuItem
            v-else
            :value="item.id"
            :label="item.label"
            :disabled="item.disabled || isLoading(item)"
            :disabled-reason="reasonOf(item)"
            :aria-busy="isLoading(item) || undefined"
            :type="isToggle(item) ? 'checkbox' : 'default'"
            :selected="isToggle(item) && Boolean(item.pressed)"
          >
            <template #leading>
              <Spinner
                v-if="isLoading(item)"
                class="size-4"
              />
              <i
                v-else
                :class="iconOf(item)"
                class="w-4 text-center"
                aria-hidden="true"
              />
            </template>
          </DropdownMenuItem>
        </template>
      </DropdownMenuGroup>
    </DropdownMenu>
  </div>
</template>
