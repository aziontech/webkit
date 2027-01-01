<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    ref,
    useAttrs,
    useId,
    useSlots,
    watch
  } from 'vue'

  import {
    commandShortcutKeys,
    isMac as platformIsMac,
    shortcutLabel
  } from '../../../../composables/use-menu-root/lib/command-keys'
  import { toAriaKeyshortcuts } from '../../../../composables/use-shortcuts/lib/keys'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { safeHref } from '../../../../utils/safe-href'
  import { useDropdownMenuContext } from '../composables/use-dropdown-menu-context'
  import type {
    DropdownMenuItemSeverity,
    DropdownMenuItemTarget,
    DropdownMenuItemType
  } from '../injection-key'
  import { DropdownMenuGroupInjectionKey, DropdownMenuItemsInjectionKey } from '../injection-key'

  defineOptions({
    name: 'DropdownMenuItem',
    inheritAttrs: false
  })

  export type { DropdownMenuItemTarget } from '../injection-key'

  export interface DropdownMenuItemProps {
    /** Identifier emitted on the root select event when this option is activated. */
    value: string | number
    /** Plain-text label; falls back to the default slot when omitted. */
    label?: string
    /**
     * Keyboard shortcut such as mod+P, drawn as a key hint on the trailing side; mod is
     * Meta on macOS and Ctrl elsewhere. A shared window listener matches the shortcut and
     * emits `select` for this option. Mutually exclusive with
     * the trailing slot.
     */
    command?: string
    /** Disables interaction and applies disabled tokens. */
    disabled?: boolean
    /** Why the item is disabled; the item stays reachable by the arrow keys and reads this as its description. */
    disabledReason?: string
    /** Marks the option as checked: a radio-style check on a default option, the check or dot on a checkbox or radio option. */
    selected?: boolean
    /** Destination URL; the option renders as a link that still emits select. */
    href?: string
    /** Where the link opens; `_blank` adds `rel="noopener noreferrer"`, the external-link glyph and the new-tab hint. */
    target?: DropdownMenuItemTarget
    /** Secondary line under the label, cut at two lines; set, the row grows to fit both lines. */
    description?: string
    /** Item role: a plain action that closes the menu, or a checkbox, switch or radio item that keeps it open. */
    type?: DropdownMenuItemType
    /** Colour meaning of the row: danger marks a destructive action such as Delete. */
    severity?: DropdownMenuItemSeverity
  }

  const props = withDefaults(defineProps<DropdownMenuItemProps>(), {
    label: '',
    command: '',
    disabled: false,
    disabledReason: '',
    selected: false,
    href: '',
    target: '_self',
    description: '',
    type: 'default',
    severity: 'neutral'
  })

  defineSlots<{
    default(): unknown
    leading(): unknown
    trailing(): unknown
  }>()

  const attrs = useAttrs()
  const slots = useSlots()
  const ctx = useDropdownMenuContext()
  const groupRendered = inject(DropdownMenuGroupInjectionKey, null)
  const { t } = useTranslate({ common: en.common })
  const uid = useId()
  const itemId = `${uid}-item`
  const descriptionId = `${uid}-description`
  const reasonId = `${uid}-reason`

  const registry = inject(DropdownMenuItemsInjectionKey, null)
  const registryId = Symbol('DropdownMenuItem')
  registry?.register(registryId)
  onBeforeUnmount(() => registry?.unregister(registryId))

  const rootAttrs = computed(() => {
    const { onClick: _onClick, ...rest } = attrs
    return rest
  })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'dropdown-menu-item'
  )

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const hasCommand = computed(() => props.command.length > 0 && shortcutsEnabled.value)
  const isMac = ref(false)
  onMounted(() => {
    isMac.value = platformIsMac()
  })
  const commandLabel = computed(() => shortcutLabel(props.command, isMac.value))
  const ariaKeyshortcuts = computed(() => {
    if (hasCommand.value && !props.disabled)
      return toAriaKeyshortcuts(commandShortcutKeys(props.command)) || undefined
    const own = attrs['aria-keyshortcuts']
    return typeof own === 'string' && own ? own : undefined
  })
  const linkHref = computed(() => safeHref(props.href))
  const isLink = computed(() => linkHref.value !== null && !props.disabled)
  const newTab = computed(() => isLink.value && props.target === '_blank')
  const hasDescription = computed(() => props.description.length > 0)
  const reason = computed(() => (props.disabled ? props.disabledReason : ''))
  const describedBy = computed(
    () =>
      [hasDescription.value ? descriptionId : '', reason.value ? reasonId : '']
        .filter(Boolean)
        .join(' ') || undefined
  )
  const hasLeading = () => Boolean(slots['leading'])
  const hasTrailing = () => Boolean(slots['trailing'])

  const checkable = computed(() => props.type !== 'default')

  const hasIndicator = computed(() => props.type === 'checkbox' || props.type === 'radio')

  const role = computed(() =>
    props.type === 'checkbox' || props.type === 'switch'
      ? 'menuitemcheckbox'
      : props.type === 'radio' || props.selected
        ? 'menuitemradio'
        : 'menuitem'
  )

  const ariaChecked = computed<'true' | 'false' | undefined>(() => {
    if (checkable.value) return props.selected ? 'true' : 'false'
    return props.selected ? 'true' : undefined
  })

  function activate(event: globalThis.MouseEvent | globalThis.KeyboardEvent) {
    if (props.disabled) return
    ctx.selectOption(props.value, event, !checkable.value)
    for (const listener of [attrs['onClick']].flat())
      if (typeof listener === 'function') listener(event)
  }

  function onClick(event: globalThis.MouseEvent) {
    activate(event)
  }

  function onPointerenter() {
    ctx.setActiveSub(null, true)
  }

  function onFocus() {
    ctx.setActiveSub(null)
  }

  function onKeydown(event: globalThis.KeyboardEvent) {
    if (event.key === 'Enter' && isLink.value) return
    if (event.key === ' ' && isLink.value) {
      event.preventDefault()
      ;(event.currentTarget as globalThis.HTMLElement | null)?.click()
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      activate(event)
    }
  }

  let unregisterCommand: (() => void) | null = null

  watch(
    () => [props.command, props.disabled] as const,
    ([command, disabled]) => {
      unregisterCommand?.()
      unregisterCommand = null
      if (command && !disabled) {
        unregisterCommand = ctx.registerCommand(command, (event) => activate(event))
      }
    },
    { immediate: true }
  )

  onBeforeUnmount(() => {
    unregisterCommand?.()
  })

  const ROOT_CLASS =
    'flex h-(--height-row-md) min-h-(--height-row-md) cursor-pointer select-none items-center gap-(--spacing-xs) rounded-(--shape-button) border-y border-transparent bg-clip-padding ' +
    'forced-colors:border-y-0 px-(--spacing-sm) py-(--spacing-2xs) text-label-sm text-(--text-default) no-underline outline-none transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none not-data-[disabled]:hover:bg-(--bg-hover) not-data-[disabled]:focus-visible:bg-(--bg-hover) focus-ring-inset ' +
    'not-data-[disabled]:data-[highlighted]:bg-(--bg-hover) data-[type=default]:data-[selected]:bg-(--bg-selected) ' +
    'data-[severity=danger]:text-(--text-danger) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled) ' +
    'data-[ungrouped]:mx-(--spacing-2xs) ' +
    'data-[description]:h-auto data-[description]:items-start data-[description]:py-(--spacing-xs)'

  const SWITCH_CLASS =
    'group/switch ms-(--spacing-sm) flex h-5 w-9 shrink-0 items-center rounded-(--shape-control) border border-(--border-mark) px-0.5 ' +
    'data-[checked]:border-transparent data-[checked]:bg-(--accent) data-[disabled]:bg-(--bg-disabled) ' +
    'data-[disabled]:data-[checked]:border-(--border-mark) data-[disabled]:data-[checked]:bg-(--accent-mask) forced-colors:data-[checked]:bg-[Highlight]'

  const THUMB_CLASS =
    'size-4 rounded-(--radius) bg-(--text-muted) transition-transform duration-moderate-01 motion-reduce:transition-none ' +
    'group-data-[checked]/switch:translate-x-3.5 rtl:group-data-[checked]/switch:-translate-x-3.5 group-data-[checked]/switch:bg-(--accent-foreground) ' +
    'group-data-[disabled]/switch:bg-(--text-disabled) group-data-[disabled]/switch:group-data-[checked]/switch:bg-(--text-muted) ' +
    'forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:group-data-[disabled]/switch:bg-[GrayText]'
</script>

<template>
  <Teleport
    v-if="groupRendered ? groupRendered() : ctx.panelBodyEl.value"
    :to="ctx.panelBodyEl.value ?? 'body'"
    :disabled="groupRendered !== null"
  >
    <component
      :is="isLink ? 'a' : 'div'"
      :id="itemId"
      v-bind="rootAttrs"
      :href="isLink ? (linkHref ?? undefined) : undefined"
      :target="isLink && target === '_blank' ? '_blank' : undefined"
      :rel="newTab ? 'noopener noreferrer' : undefined"
      :role="role"
      tabindex="-1"
      :aria-checked="ariaChecked"
      :aria-disabled="disabled || undefined"
      :aria-describedby="describedBy"
      :aria-keyshortcuts="ariaKeyshortcuts"
      :title="reason || undefined"
      :data-testid="testId"
      data-slot="dropdown-menu-item"
      :data-type="type"
      :data-severity="severity"
      :data-selected="selected || null"
      :data-disabled="disabled || null"
      :data-disabled-reason="reason ? '' : null"
      :data-ungrouped="groupRendered ? null : ''"
      :data-description="hasDescription || null"
      :class="ROOT_CLASS"
      @click="onClick"
      @keydown="onKeydown"
      @pointerenter="onPointerenter"
      @focus="onFocus"
    >
      <span
        v-if="hasIndicator"
        aria-hidden="true"
        :data-testid="`${testId}__indicator`"
        class="flex size-4 shrink-0 items-center justify-center in-data-[description]:h-lh"
      >
        <i
          aria-hidden="true"
          v-if="type === 'checkbox' && selected"
          class="az az-check text-[length:inherit] leading-none"
        />
        <span
          v-else-if="type === 'radio' && selected"
          class="size-1.5 rounded-full bg-current"
        />
      </span>

      <span
        v-if="hasLeading()"
        :data-testid="`${testId}__leading`"
        class="flex shrink-0 items-center in-data-[description]:h-lh"
      >
        <slot name="leading" />
      </span>

      <span class="flex min-w-0 flex-1 flex-col gap-(--spacing-2xs) text-start">
        <span
          class="truncate in-data-[description]:line-clamp-2 in-data-[description]:whitespace-normal"
          ><slot>{{ label }}</slot
          ><span
            v-if="newTab"
            class="sr-only"
            >{{ ' ' }}{{ t('common.newTab') }}</span
          ></span
        >
        <span
          v-if="hasDescription"
          :id="descriptionId"
          aria-hidden="true"
          :data-testid="`${testId}__description`"
          class="line-clamp-2 text-body-xs text-(--text-muted)"
          >{{ description }}</span
        >
        <span
          v-if="reason"
          :id="reasonId"
          aria-hidden="true"
          :data-testid="`${testId}__reason`"
          class="sr-only"
          >{{ reason }}</span
        >
      </span>

      <span
        v-if="hasTrailing() && !hasCommand"
        :data-testid="`${testId}__trailing`"
        class="flex shrink-0 items-center in-data-[description]:h-lh"
      >
        <slot name="trailing" />
      </span>

      <span
        v-else-if="hasCommand"
        :data-testid="`${testId}__command`"
        aria-hidden="true"
        class="flex shrink-0 items-center text-label-sm text-(--text-muted) pointer-coarse:hidden"
      >
        <kbd
          dir="ltr"
          class="font-[inherit]"
          >{{ commandLabel }}</kbd
        >
      </span>

      <i
        v-else-if="newTab"
        :data-testid="`${testId}__external`"
        class="az az-external-link flex shrink-0 items-center text-body-xs text-(--text-muted) in-data-[description]:h-lh"
        aria-hidden="true"
      />

      <span
        v-if="type === 'switch'"
        aria-hidden="true"
        :data-testid="`${testId}__switch`"
        :data-checked="selected || null"
        :data-disabled="disabled || null"
        :class="SWITCH_CLASS"
      >
        <span :class="THUMB_CLASS" />
      </span>

      <i
        v-if="selected && !checkable"
        :data-testid="`${testId}__check`"
        class="az az-check flex shrink-0 items-center text-body-xs text-(--text-default) in-data-[description]:h-lh"
        aria-hidden="true"
      />
    </component>
  </Teleport>
</template>
