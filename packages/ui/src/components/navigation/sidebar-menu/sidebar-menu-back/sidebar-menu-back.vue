<script setup lang="ts">
  import { type ComponentPublicInstance, computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { cn } from '../../../../utils/cn'
  import { useSidebarMenuContext } from '../composables/use-sidebar-menu-context'
  import { useSidebarMenuTip } from '../composables/use-sidebar-menu-tip'

  defineOptions({
    name: 'SidebarMenuBack',
    inheritAttrs: false
  })

  export interface SidebarMenuBackProps {
    /** Names the destination Back returns to, overriding the level below it on the stack. Set it to name the menu root, which has no trigger to name itself. */
    label?: string
    /** The page Back links to. Set, Back renders an anchor that follows it instead of leaving the level, and renders at the root level too. */
    href?: string
  }

  const props = withDefaults(defineProps<SidebarMenuBackProps>(), {
    label: '',
    href: ''
  })

  defineSlots<{
    default?(): unknown
  }>()

  const ctx = useSidebarMenuContext()
  const attrs = useAttrs()
  const { t } = useTranslate({ sidebarMenu: en.sidebarMenu })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'sidebar-menu-back')

  const isVisible = computed(() => ctx.backHost.value !== null || props.href !== '')

  const destination = computed(() => {
    const levels = ctx.levels.value
    return props.label || (levels.length > 1 ? levels[levels.length - 2].label : '')
  })

  const text = computed(() =>
    destination.value
      ? t('sidebarMenu.backTo', { label: destination.value })
      : t('sidebarMenu.back')
  )

  const { rail, tip } = useSidebarMenuTip(text)

  const ROOT_CLASS =
    'group relative flex h-8 pointer-coarse:min-h-11 w-full shrink-0 items-center gap-(--spacing-xs) ' +
    'rounded-(--shape-control) border-y border-transparent bg-clip-padding forced-colors:border-y-0 ' +
    'pe-(--spacing-xs) py-(--spacing-2xs) ps-(--spacing-2xs) ' +
    'text-(--text-default) ' +
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 before:content-[''] before:transition-opacity " +
    'before:duration-fast-02 before:ease-productive-entrance ' +
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--bg-active) after:opacity-0 after:content-[''] after:transition-opacity " +
    'after:duration-fast-02 after:ease-productive-entrance ' +
    'hover:before:opacity-100 focus-visible:before:opacity-100 active:after:opacity-100 ' +
    'motion-reduce:before:transition-none motion-reduce:after:transition-none ' +
    'focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sidebar-menu-ring-offset,var(--bg-canvas))] ' +
    'data-[rail]:size-8 data-[rail]:justify-center data-[rail]:p-0!'

  const ICON_CLASS =
    'az az-chevron-left size-4 shrink-0 leading-none text-[length:inherit] text-(--text-muted) ' +
    'group-hover:text-(--text-default) group-focus-visible:text-(--text-default) rtl:-scale-x-100'

  const rootClass = computed(() => cn(ROOT_CLASS, attrs.class as string | undefined))

  const registerElement = (el: globalThis.Element | ComponentPublicInstance | null) => {
    ctx.setBackElement(el as globalThis.HTMLElement | null)
  }
</script>

<template>
  <Teleport
    v-if="isVisible"
    :to="ctx.backHost.value ?? 'body'"
    :disabled="ctx.backHost.value === null"
  >
    <div
      :data-rail="rail ? '' : undefined"
      class="relative mb-(--spacing-sm) w-full shrink-0 data-[rail]:flex data-[rail]:justify-center"
    >
      <component
        :is="tip.is"
        v-bind="tip.props"
      >
        <component
          :is="href ? 'a' : 'button'"
          :ref="registerElement"
          data-slot="sidebar-menu-back"
          v-bind="$attrs"
          :href="href || undefined"
          :type="href ? undefined : 'button'"
          :data-testid="testId"
          :data-rail="rail ? '' : undefined"
          :class="rootClass"
          @click="href || ctx.pop()"
        >
          <span
            class="relative flex size-8 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            <i
              :class="ICON_CLASS"
              aria-hidden="true"
              :data-testid="`${testId}__icon`"
            />
          </span>
          <span
            :data-rail="rail ? '' : undefined"
            class="relative min-w-0 flex-1 truncate text-start text-label-md data-[rail]:sr-only"
          >
            <slot>{{ text }}</slot>
          </span>
        </component>
      </component>
    </div>
  </Teleport>
</template>
