<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { attrsWithoutClass } from '../parts/attrs-without-class'
  import { PanelInjectionKey, type PanelSize } from './injection-key'

  defineOptions({
    name: 'Panel',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  export interface PanelProps {
    /** Max width of the panel shell. */
    size?: PanelSize
    /** When true, `size` max-width applies from `md` up only (dialog mobile bottom sheet). */
    sizeAtMd?: boolean
  }

  const props = withDefaults(defineProps<PanelProps>(), {
    size: 'medium',
    sizeAtMd: false
  })

  const attrs = useAttrs()

  const isFluid = computed(() => attrs['data-fluid'] !== undefined && attrs['data-fluid'] !== false)

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'panel')

  provide(PanelInjectionKey, {
    testId: testId.value
  })

  const width = computed(() => {
    if (isFluid.value) return 'fluid'
    return props.sizeAtMd ? `${props.size}-md` : props.size
  })

  const ROOT_CLASS =
    'flex w-full max-h-full flex-col overflow-hidden rounded-(--shape-card) border border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface) shadow-(--shadow-2xl) ' +
    'data-[width=fluid]:max-w-none data-[width=small]:max-w-(--container-sm) data-[width=medium]:max-w-(--container-xl) data-[width=large]:max-w-(--container-2xl) ' +
    'data-[width=xlarge]:max-w-(--container-4xl) ' +
    'data-[width=small-md]:md:max-w-(--container-sm) data-[width=medium-md]:md:max-w-(--container-xl) data-[width=large-md]:md:max-w-(--container-2xl) ' +
    'data-[width=xlarge-md]:md:max-w-(--container-4xl)'
</script>

<template>
  <div
    data-slot="panel"
    v-bind="attrsWithoutClass(attrs)"
    :data-width="width"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
  >
    <slot />
  </div>
</template>
