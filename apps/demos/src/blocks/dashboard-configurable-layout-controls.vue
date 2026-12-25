<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed, nextTick, ref } from 'vue'

  import { CONFIGURABLE_COPY, type ConfigurableCopy } from './dashboard-configurable.configurable-copy'

  export interface LayoutControlsProps {
    /** The layout differs from the default, so Reset layout shows. */
    customized?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ConfigurableCopy>
  }

  const props = withDefaults(defineProps<LayoutControlsProps>(), {
    customized: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    reset: [event: MouseEvent]
  }>()

  const editing = defineModel<boolean>('editing', { default: false })

  const copy = computed<ConfigurableCopy>(() => ({ ...CONFIGURABLE_COPY, ...props.labels }))

  const controlsEl = ref<HTMLElement | null>(null)

  const onReset = async (event: MouseEvent) => {
    emit('reset', event)
    await nextTick()
    if (!props.customized)
      controlsEl.value?.querySelector<HTMLElement>('button[aria-pressed]')?.focus()
  }
</script>

<template>
  <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
    <p
      v-if="editing"
      class="m-0 min-w-0 grow text-body-sm text-(--text-muted)"
    >
      {{ copy.editHelp }}
    </p>
    <div
      ref="controlsEl"
      class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)"
    >
      <Button
        v-if="customized"
        :label="copy.resetLayout"
        variant="ghost"
        size="medium"
        icon="az az-replay"
        @click="onReset"
      />
      <Button
        :label="editing ? copy.done : copy.editLayout"
        :variant="editing ? 'primary' : 'outline'"
        size="medium"
        :icon="editing ? 'az az-check' : 'az az-layout-grid'"
        :aria-pressed="editing"
        @click="editing = !editing"
      />
    </div>
  </div>
</template>
