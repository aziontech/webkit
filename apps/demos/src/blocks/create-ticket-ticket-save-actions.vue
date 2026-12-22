<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './create-ticket.ticket-copy'

  export interface TicketSaveActionsProps {
    /** The pickers' data is still arriving; neither create button works yet. */
    loading?: boolean
    /** The create request is in flight. */
    submitting?: boolean
    /** The request in flight came from Save and add another. */
    addAnother?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketSaveActionsProps>(), {
    loading: false,
    submitting: false,
    addAnother: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    cancel: [event: MouseEvent]
    'add-another': [event: MouseEvent]
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))
</script>

<template>
  <div
    class="flex items-center gap-(--spacing-sm) max-sm:grid max-sm:grid-cols-[1fr_1fr] max-sm:gap-(--spacing-xs)"
  >
    <Button
      type="button"
      :label="copy.cancel"
      variant="outline"
      size="medium"
      :disabled="submitting"
      @click="(event: MouseEvent) => emit('cancel', event)"
    />
    <span class="contents max-sm:hidden">
      <Button
        type="button"
        :label="copy.saveAndAddAnother"
        variant="secondary"
        size="medium"
        :disabled="loading || (submitting && !addAnother)"
        :loading="submitting && addAnother"
        @click="(event: MouseEvent) => emit('add-another', event)"
      />
    </span>
    <Button
      variant="primary"
      size="medium"
      type="submit"
      :disabled="loading || (submitting && addAnother)"
      :loading="submitting && !addAnother"
      :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
    >
      {{ copy.save }}
      <span
        v-if="shortcutsEnabled"
        class="contents max-sm:hidden"
        aria-hidden="true"
      >
        <Kbd
          meta
          key-name="enter"
          size="small"
        />
      </span>
    </Button>
  </div>
</template>
