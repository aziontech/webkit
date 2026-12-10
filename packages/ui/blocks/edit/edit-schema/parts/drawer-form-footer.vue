<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import { SCHEMA_COPY, type SchemaCopy } from '../lib/schema-copy'

  const props = withDefaults(
    defineProps<{
      submitLabel: string
      submitting: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    cancel: []
  }>()

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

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
        :label="copy.cancel"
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
