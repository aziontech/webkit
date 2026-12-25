<script setup lang="ts">
  import { useId } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'

  defineOptions({ name: 'TableHeadCellGrip' })

  const props = defineProps<{
    testId: string
    labelId: string
  }>()

  const emit = defineEmits<{
    'move-start': [event: PointerEvent]
    'move-keydown': [event: KeyboardEvent]
  }>()

  const { t } = useTranslate({ tableHeadCell: en.tableHeadCell })

  const moveById = useId()
  const moveHintId = useId()

  const MOVE_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End']

  const onPointerdown = (event: PointerEvent) => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    emit('move-start', event)
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (MOVE_KEYS.includes(event.key)) emit('move-keydown', event)
  }

  const GRIP_CLASS =
    'relative flex size-full cursor-grab touch-none items-center justify-center rounded-(--shape-control) ' +
    'bg-transparent text-(--text-muted) transition-colors duration-moderate-01 ease-out motion-reduce:transition-none ' +
    'hover:bg-(--bg-hover) hover:text-(--text-default) active:cursor-grabbing focus-ring ' +
    "before:absolute before:inset-y-0 before:-inset-x-1 before:content-['']"
</script>

<template>
  <button
    type="button"
    data-column-grip
    :data-testid="`${props.testId}__grip`"
    :aria-labelledby="`${moveById} ${props.labelId}`"
    :aria-describedby="moveHintId"
    :class="GRIP_CLASS"
    @click.stop
    @pointerdown="onPointerdown"
    @keydown="onKeydown"
  >
    <i
      aria-hidden="true"
      class="az az-grip-vertical"
    />
  </button>
  <span
    :id="moveById"
    hidden
    >{{ t('tableHeadCell.move') }}</span
  >
  <span
    :id="moveHintId"
    hidden
    >{{ t('tableHeadCell.moveHint') }}</span
  >
</template>
