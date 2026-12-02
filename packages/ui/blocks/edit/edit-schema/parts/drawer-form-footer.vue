<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  const props = defineProps<{ submitLabel: string; submitting: boolean }>()

  const emit = defineEmits<{
    cancel: []
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const footerEl = ref<HTMLElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.submitLabel,
    group: 'Drawer',
    element: footerEl,
    when: () => !props.submitting,
    handler: () => footerEl.value?.closest('form')?.requestSubmit()
  })
</script>

<template>
  <PanelFooter>
    <div
      ref="footerEl"
      class="flex w-full justify-end gap-(--spacing-xs)"
    >
      <Button
        type="button"
        label="Cancel"
        variant="outline"
        size="medium"
        :disabled="submitting"
        @click="emit('cancel')"
      />
      <Button
        type="submit"
        variant="primary"
        size="medium"
        :loading="submitting"
        :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
      >
        {{ submitLabel }}
        <Kbd
          meta
          key-name="enter"
          size="small"
          aria-hidden="true"
        />
      </Button>
    </div>
  </PanelFooter>
</template>
