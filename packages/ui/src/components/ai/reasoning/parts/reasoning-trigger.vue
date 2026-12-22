<script setup lang="ts">
  import { ref } from 'vue'

  defineOptions({ name: 'ReasoningTrigger', inheritAttrs: false })

  interface Props {
    /** The region this control shows and hides is open. */
    open: boolean
    /** Id of that region. */
    controls: string
  }

  defineProps<Props>()

  defineSlots<{
    /** The label, after the chevron. */
    default(): unknown
  }>()

  const buttonEl = ref<HTMLButtonElement | null>(null)

  defineExpose({
    /** Move focus to the control. */
    focus: () => buttonEl.value?.focus()
  })

  const TRIGGER_CLASS =
    'relative inline-flex min-h-8 w-fit items-center gap-(--spacing-2xs) rounded-(--shape-control) text-body-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance pointer-coarse:min-h-11 ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring'

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <button
    ref="buttonEl"
    v-bind="$attrs"
    type="button"
    :aria-expanded="open ? 'true' : 'false'"
    :aria-controls="controls"
    :class="TRIGGER_CLASS"
  >
    <span
      class="flex size-4 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <i
        :data-state="open ? 'open' : 'closed'"
        :class="CHEVRON_CLASS"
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
