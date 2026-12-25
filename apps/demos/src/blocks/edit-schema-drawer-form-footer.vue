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

  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'

  const props = withDefaults(
    defineProps<{
      submitLabel: string
      submitting: boolean
      /** The submit's look; danger for a change that cannot be undone. */
      submitVariant?: 'primary' | 'danger'
      /** Holds the submit off until the form has something to send. */
      submitDisabled?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { submitVariant: 'primary', submitDisabled: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    cancel: []
  }>()

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const footerEl = ref<{ $el?: HTMLElement } | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: () => props.submitLabel,
    group: 'Drawer',
    element: () => footerEl.value?.$el ?? null,
    when: () => !props.submitting && !props.submitDisabled,
    handler: () => footerEl.value?.$el?.closest('form')?.requestSubmit()
  })
</script>

<template>
  <PanelFooter ref="footerEl">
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
      :variant="submitVariant"
      size="medium"
      :loading="submitting"
      :disabled="submitDisabled"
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
  </PanelFooter>
</template>
