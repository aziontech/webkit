<script setup lang="ts">
  import { computed, inject, useAttrs } from 'vue'

  import { cn } from '../../../utils/cn'
  import { attrsWithoutClass } from '../parts/attrs-without-class'
  import { PanelHeaderEndInjectionKey, PanelInjectionKey } from './injection-key'

  defineOptions({
    name: 'PanelHeader',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = inject(PanelInjectionKey)
  const testId = computed(() => String(attrs['data-testid'] ?? 'panel-header'))
  const headerEnd = inject(PanelHeaderEndInjectionKey, null)
  const endComponent = computed(() =>
    headerEnd && headerEnd.panelTestId === ctx?.testId ? headerEnd.component.value : null
  )

  const ROOT_CLASS =
    'flex bar-lg [--bar-content:var(--height-control-md)] shrink-0 items-center justify-between gap-(--spacing-xs) pointer-coarse:gap-(--spacing-sm) border-0 border-b ' +
    'border-b-(length:--border-width-default) border-b-(--border-muted) bg-(--bg-surface) ' +
    'ps-(--spacing-lg) pe-(--spacing-md)'
</script>

<template>
  <header
    data-slot="panel-header"
    v-bind="attrsWithoutClass(attrs)"
    role="none"
    :class="cn(ROOT_CLASS, attrs.class as string | undefined)"
    :data-testid="testId"
  >
    <template v-if="endComponent">
      <div class="flex min-w-0 flex-1 items-center justify-between gap-(--spacing-xs)">
        <slot />
      </div>
      <div class="flex h-(--height-control-md) shrink-0 items-center self-start">
        <component :is="endComponent" />
      </div>
    </template>
    <slot v-else />
  </header>
</template>
