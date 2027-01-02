<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { cn } from '../../../../utils/cn'
  import { directionalIconClass } from '../../../../utils/directional-icons'
  import { safeHref } from '../../../../utils/safe-href'

  defineOptions({
    name: 'BreadcrumbItem',
    inheritAttrs: false
  })

  export interface BreadcrumbItemProps {
    /** Visible segment label. */
    label?: string
    /** Destination when the segment is a link (ignored when `active` is true); empty renders the segment as plain text. */
    href?: string
    /** Marks the current page (last segment); renders as span with `aria-current="page"`. */
    active?: boolean
    /** When true, renders a leading icon before the label. */
    showIcon?: boolean
    /** Azion icon class for the leading icon when `showIcon` is true; empty shows `az az-box`. */
    icon?: string
    /** Disables interaction and applies disabled tokens. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<BreadcrumbItemProps>(), {
    label: '',
    href: '',
    active: false,
    showIcon: false,
    icon: '',
    disabled: false
  })

  const emit = defineEmits<{
    click: [event: MouseEvent, item: { label: string; href: string }]
  }>()

  const attrs = useAttrs()

  const ROOT_CLASS =
    'group/breadcrumb-item relative inline-flex min-h-6 min-w-0 items-center justify-center gap-(--spacing-xs) rounded-(--shape-button) px-(--spacing-xs) py-(--spacing-2xs) text-label-md ' +
    'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'text-(--text-muted) hover:text-(--text-default) ' +
    'aria-[current=page]:pe-0 aria-[current=page]:before:hidden aria-[current=page]:after:hidden ' +
    'aria-[current=page]:text-(--text-default) aria-[current=page]:hover:text-(--text-default) ' +
    'data-[active=true]:text-(--text-default) data-[active=true]:hover:text-(--text-default) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:text-(--text-disabled) data-[disabled]:hover:text-(--text-disabled) data-[disabled]:hover:before:opacity-0 ' +
    'data-[disabled]:active:after:opacity-0 ' +
    'data-[inert]:before:hidden data-[inert]:after:hidden data-[inert]:hover:text-(--text-muted) ' +
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-hover) before:opacity-0 before:content-[''] before:transition-opacity " +
    'before:duration-fast-02 before:ease-productive-entrance after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-(--bg-active) after:opacity-0 ' +
    "after:content-[''] after:transition-opacity after:duration-fast-02 after:ease-productive-entrance hover:before:opacity-100 active:after:opacity-100 " +
    'motion-reduce:before:transition-none motion-reduce:after:transition-none focus-ring ' +
    'focus-visible:ring-offset-1 focus-visible:ring-offset-(--bg-canvas) focus-visible:bg-(--bg-mask) focus-visible:border focus-visible:border-(--border-default)'

  const resolvedIcon = computed(() => props.icon || 'az az-box')
  const resolvedHref = computed(() => safeHref(props.href) ?? '')
  const isInert = computed(() => !props.active && !props.disabled && !resolvedHref.value)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'breadcrumb-item')

  const passthroughAttrs = computed(() => {
    const rest = { ...attrs }

    delete rest.class
    delete rest['data-testid']

    return rest
  })

  const onClick = (event: MouseEvent) => {
    if (props.disabled) {
      event.preventDefault()
      return
    }
    if (isInert.value) return

    emit('click', event, { label: props.label, href: resolvedHref.value })
  }
</script>

<template>
  <component
    :is="active || isInert ? 'span' : 'a'"
    data-slot="breadcrumb-item"
    v-bind="passthroughAttrs"
    :href="active || disabled || isInert ? undefined : resolvedHref"
    :role="disabled && !active ? 'link' : (passthroughAttrs['role'] as string | undefined)"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
    :data-active="active ? 'true' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :data-inert="isInert ? '' : undefined"
    :aria-current="active ? 'page' : undefined"
    :aria-disabled="disabled ? true : undefined"
    :tabindex="active || disabled ? -1 : undefined"
    @click="onClick"
  >
    <i
      v-if="showIcon"
      :class="[resolvedIcon, directionalIconClass(resolvedIcon)]"
      class="relative z-1 size-3.5 shrink-0 text-label-md leading-none"
      aria-hidden="true"
      :data-testid="`${testId}__icon`"
    />
    <span
      data-slot="label"
      class="relative z-1 min-w-0 truncate"
      :data-testid="`${testId}__label`"
    >
      {{ label }}
    </span>
    <span
      v-if="!active && !isInert"
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
  </component>
</template>
