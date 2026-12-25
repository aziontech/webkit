<script setup lang="ts">
  import { useEventListener } from '@vueuse/core'
  import { computed, getCurrentInstance, onBeforeUnmount, ref, useAttrs, watch } from 'vue'

  import { useDirection } from '../../../composables/use-direction'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { cn } from '../../../utils/cn'
  import { provideNavigationMenuContext } from './composables/use-navigation-menu-context'
  import {
    createChangeEventDetails,
    type NavigationMenuRootEmit,
    useNavigationMenuRoot
  } from './composables/use-navigation-menu-root'

  defineOptions({ name: 'NavigationMenu', inheritAttrs: false })

  export type NavigationMenuOrientation = 'horizontal' | 'vertical'
  export type NavigationMenuValue = string | number | null

  export interface NavigationMenuProps {
    /** Uncontrolled initial open item value. */
    defaultValue?: NavigationMenuValue
    /** Hover-open delay in milliseconds. */
    delay?: number
    /** Hover-close delay in milliseconds. */
    closeDelay?: number
    /** Menu orientation. */
    orientation?: NavigationMenuOrientation
    /** Accessible name for the root navigation landmark. Empty uses the locale catalog (`Main`). */
    ariaLabel?: string
    /** Value of the item whose link is the current page. Empty leaves it to each link's `active`. */
    activeKey?: string
  }

  const props = withDefaults(defineProps<NavigationMenuProps>(), {
    defaultValue: null,
    delay: 50,
    closeDelay: 300,
    orientation: 'horizontal',
    ariaLabel: '',
    activeKey: ''
  })

  defineEmits<{
    'open-transition-end': [open: boolean]
  }>()

  const model = defineModel<NavigationMenuValue | undefined>({ default: undefined })

  defineSlots<{ default(): unknown }>()

  const attrs = useAttrs()
  const passthroughAttrs = computed(() => {
    const { class: omittedClass, ...rest } = attrs
    void omittedClass
    return rest
  })
  const { t } = useTranslate({ navigationMenu: en.navigationMenu })
  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'navigation-menu')

  const ROOT_CLASS =
    'relative [--navigation-menu-highlight-background:color-mix(in_srgb,var(--bg-hover)_60%,transparent)]'

  const internalValue = ref(props.defaultValue)
  const isControlled = computed(() => model.value !== undefined)
  const controlledValue = computed(() => (isControlled.value ? (model.value ?? null) : null))

  const instance = getCurrentInstance()
  const rootEmit: NavigationMenuRootEmit = (event: string, ...args: unknown[]) => {
    instance?.emit(event, ...args)
  }

  const rootState = useNavigationMenuRoot(
    controlledValue,
    isControlled,
    internalValue,
    {
      delay: () => props.delay,
      closeDelay: () => props.closeDelay,
      orientation: () => props.orientation,
      dir: useDirection()
    },
    rootEmit
  )

  provideNavigationMenuContext({ ...rootState, activeKey: computed(() => props.activeKey) })

  const navEl = ref<HTMLElement | null>(null)

  const onDocumentFocusin = (event: FocusEvent) => {
    const target = event.target instanceof Node ? event.target : null
    if (!target || navEl.value?.contains(target) || rootState.popupEl.value?.contains(target))
      return
    rootState.setValue(null, createChangeEventDetails('focus-out', event, undefined))
  }

  const stopFocusWatch = () =>
    globalThis.document?.removeEventListener('focusin', onDocumentFocusin)

  watch(
    rootState.open,
    (open) => {
      if (open) globalThis.document?.addEventListener('focusin', onDocumentFocusin)
      else stopFocusWatch()
    },
    { immediate: true }
  )

  onBeforeUnmount(stopFocusWatch)

  const onDocumentKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    event.preventDefault()
    rootState.cancelTimers()
    rootState.setValue(null, createChangeEventDetails('escape-key', event, undefined))
  }

  useEventListener(
    () => (rootState.open.value ? globalThis.document : null),
    'keydown',
    onDocumentKeydown
  )

  defineExpose({
    unmount: rootState.unmount
  })
</script>

<template>
  <nav
    data-slot="navigation-menu"
    ref="navEl"
    v-bind="passthroughAttrs"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
    :aria-label="ariaLabel || t('navigationMenu.label')"
    :data-state="rootState.open.value ? 'open' : 'closed'"
    :data-orientation="orientation"
  >
    <slot />
  </nav>
</template>
