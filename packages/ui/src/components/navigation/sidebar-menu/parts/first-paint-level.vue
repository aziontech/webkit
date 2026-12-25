<script setup lang="ts">
  import { computed, provide, useId } from 'vue'

  import { SidebarMenuSubInjectionKey } from '../injection-key'

  defineOptions({
    name: 'SidebarMenuFirstPaintLevel',
    inheritAttrs: false
  })

  export interface SidebarMenuFirstPaintLevelProps {
    /** Id of the drill node whose rows this level shows. */
    id: string
    /** Label of that node, the level's accessible name. */
    label?: string
    /** Test id of the menu root; the level appends its part name. */
    testId?: string
  }

  const props = withDefaults(defineProps<SidebarMenuFirstPaintLevelProps>(), {
    label: '',
    testId: 'sidebar-menu'
  })

  defineSlots<{
    default(): unknown
  }>()

  const uid = useId()

  provide(SidebarMenuSubInjectionKey, {
    id: props.id,
    level: 0,
    triggerId: `${uid}-trigger`,
    contentId: `${uid}-content`,
    open: computed(() => true),
    type: computed(() => 'drill' as const),
    label: computed(() => props.label),
    registerTrigger: () => undefined,
    setOpen: () => undefined,
    push: () => undefined
  })
</script>

<template>
  <div
    role="group"
    data-state="open"
    data-type="drill"
    :aria-label="label || undefined"
    :data-testid="`${testId}__first-paint-level`"
    class="relative z-10 flex w-full list-none flex-col"
  >
    <slot />
  </div>
</template>
