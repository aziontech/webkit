<script setup lang="ts">
  import { ref } from 'vue'

  defineOptions({ name: 'ReasoningTrigger', inheritAttrs: false })

  interface Props {
    /** The region this control shows and hides is open. */
    open: boolean
    /** Id of that region. */
    controls: string
    /** Glyph before the label. With one, the chevron follows the label and points down; without, it leads and points to the inline end. */
    icon?: string
  }

  withDefaults(defineProps<Props>(), { icon: '' })

  defineSlots<{
    /** The label. */
    default(): unknown
  }>()

  const buttonEl = ref<HTMLButtonElement | null>(null)

  const TRIGGER_CLASS =
    'relative inline-flex min-h-(--height-row-md) w-fit items-center gap-(--spacing-2xs) data-[icon]:gap-(--spacing-xs) rounded-(--shape-control) text-body-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring'

  const CHEVRON_CLASS =
    'text-body-xs transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90 ' +
    'data-[trailing]:data-[state=open]:rotate-180 rtl:data-[trailing]:data-[state=open]:rotate-180'

  defineExpose({
    /** Move focus to the control. */
    focus: () => buttonEl.value?.focus()
  })
</script>

<template>
  <button
    ref="buttonEl"
    v-bind="$attrs"
    type="button"
    :aria-expanded="open ? 'true' : 'false'"
    :aria-controls="controls"
    :data-icon="icon || null"
    :class="TRIGGER_CLASS"
  >
    <i
      v-if="icon"
      :class="[icon, 'shrink-0']"
      aria-hidden="true"
    />
    <span
      class="flex size-4 shrink-0 items-center justify-center"
      :class="icon && 'order-last'"
      aria-hidden="true"
    >
      <i
        :data-state="open ? 'open' : 'closed'"
        :data-trailing="icon ? '' : null"
        :class="[icon ? 'az az-chevron-down' : 'az az-chevron-right', CHEVRON_CLASS]"
      />
    </span>
    <slot />
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
  </button>
</template>
