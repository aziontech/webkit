<script setup lang="ts">
  import { computed, useId } from 'vue'

  import { type HandleMenuItem, useHandleMenu } from '../../../../composables/use-handle-menu'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { LazyHandleMenu } from '../../../navigation/dropdown-menu/lib/lazy-handle-menu'
  import type { FlowDiagramNodeStep } from '../composables/use-flow-diagram-node-move'

  defineOptions({ name: 'FlowDiagramMoveButton', inheritAttrs: false })

  const props = defineProps<{
    /** Name of the node the button moves. */
    name: string
    /** Test id of the owning FlowDiagram; the button and its menu append their own names. */
    testId: string
  }>()

  const emit = defineEmits<{
    /** A step was picked in the menu. */
    step: [direction: FlowDiagramNodeStep]
  }>()

  const { t } = useTranslate({ flowDiagram: en.flowDiagram })
  const panelId = useId()
  const menu = useHandleMenu()
  const label = computed(() => t('flowDiagram.move', { name: props.name }))

  const ITEMS: HandleMenuItem[] = [
    { value: 'up' },
    { value: 'down' },
    { value: 'left' },
    { value: 'right' }
  ]

  const MOVE_CLASS =
    'absolute start-1/2 top-0 z-1 flex h-(--size-4) w-(--size-8) -translate-1/2 cursor-grab touch-none items-center justify-center rounded-full border ' +
    'border-solid border-(--border-default) bg-(--bg-surface-raised) text-(--text-muted) outline-none ' +
    'opacity-0 transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none group-hover/node:opacity-100 ' +
    'focus-visible:opacity-100 aria-expanded:opacity-100 focus-ring ' +
    'pointer-coarse:opacity-100 hover:text-(--text-default) rtl:translate-x-1/2'
</script>

<template>
  <button
    type="button"
    data-slot="flow-diagram-move"
    :aria-label="label"
    aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
    aria-haspopup="menu"
    :aria-expanded="menu.open.value"
    :aria-controls="menu.open.value ? panelId : undefined"
    :data-testid="`${testId}__move`"
    :class="MOVE_CLASS"
    v-bind="$attrs"
    @pointerdown="menu.onPointerdown"
    @click="(event: MouseEvent) => menu.onClick(event)"
  >
    <span
      data-slot="touch-target"
      aria-hidden="true"
      class="absolute top-1/2 start-1/2 hidden size-11 -translate-1/2 pointer-coarse:block"
    />
    <i
      class="az az-move text-body-xs leading-none"
      aria-hidden="true"
    />
  </button>
  <LazyHandleMenu
    v-if="menu.used.value"
    :menu="menu"
    :items="ITEMS"
    :panel-id="panelId"
    :aria-label="label"
    :test-id="`${testId}__move-menu`"
    @select="(_event, action) => emit('step', action as FlowDiagramNodeStep)"
  />
</template>
