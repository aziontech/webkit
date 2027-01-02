<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useConsoleMockupShellContext } from '../composables/use-console-mockup-shell-context'

  defineOptions({ name: 'ConsoleMockupShellItem', inheritAttrs: false })

  interface Props {
    /** Beat this part arrives on; each beat lands one beat after the one before it. */
    order?: number
  }

  const props = withDefaults(defineProps<Props>(), { order: 0 })

  defineSlots<{
    /** The part's content. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { entered, animated, beatStyle } = useConsoleMockupShellContext()

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'console-mockup-shell-item'
  )

  const style = computed(() => beatStyle(props.order))

  const ROOT_CLASS =
    'opacity-0 data-entered:opacity-100 data-entered:data-animated:animate-content-enter ' +
    'motion-reduce:animate-none motion-reduce:opacity-100'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    :data-entered="entered || null"
    :data-animated="animated || null"
    :style="style"
    :class="ROOT_CLASS"
  >
    <slot />
  </div>
</template>
