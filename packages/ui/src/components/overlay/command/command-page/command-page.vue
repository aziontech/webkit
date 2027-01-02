<script setup lang="ts">
  import { computed, onBeforeUnmount, provide, toRef, useAttrs } from 'vue'

  import { useCommandContext } from '../composables/use-command-context'
  import { CommandPageInjectionKey } from '../injection-key'

  defineOptions({
    name: 'CommandPage',
    inheritAttrs: false
  })

  export interface CommandPageProps {
    /** Identifier an item opens with its `page` prop. */
    name: string
    /** Page title shown in the back control. Empty falls back to `name`. */
    title?: string
  }

  const props = withDefaults(defineProps<CommandPageProps>(), {
    title: ''
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useCommandContext()

  provide(CommandPageInjectionKey, props.name)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-page')

  const isActive = computed(() => ctx.page.value === props.name)

  const unregister = ctx.registerPage(props.name, toRef(props, 'title'))

  onBeforeUnmount(() => unregister())
</script>

<template>
  <div
    v-if="isActive"
    v-bind="attrs"
    :data-testid="testId"
    :data-page="name"
    data-slot="command-page"
    class="contents"
  >
    <slot />
  </div>
</template>
