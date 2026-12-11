<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import MessageThread from '@aziontech/ui/message-thread'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import { CUSTOMER_COPY, type CustomerCopy } from './detail-customer.customer-copy'
  import type { DetailCustomerNote } from './detail-customer.vue'

  export interface CustomerNotesTabProps {
    /** Internal notes, oldest first. */
    notes: DetailCustomerNote[]
    /** The customer's name, for the list's accessible name. */
    name?: string
    /** Placeholder notes stand in for the list. */
    loading?: boolean
    /** A note is being saved. */
    saving?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomerCopy>
  }

  const props = withDefaults(defineProps<CustomerNotesTabProps>(), {
    name: '',
    loading: false,
    saving: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'add-note': [event: MouseEvent | KeyboardEvent, text: string]
  }>()

  const copy = computed<CustomerCopy>(() => ({ ...CUSTOMER_COPY, ...props.labels }))

  const draft = defineModel<string>('draft', { default: '' })

  const tried = ref(false)
  const missing = computed(() => tried.value && draft.value.trim() === '')

  const onAdd = (event: MouseEvent | KeyboardEvent) => {
    tried.value = true
    if (draft.value.trim() === '' || props.saving) return
    tried.value = false
    emit('add-note', event, draft.value.trim())
  }

  const formEl = ref<HTMLElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const canAdd = computed(() => !props.loading && !props.saving && draft.value.trim() !== '')

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.addNoteShortcut,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () =>
      canAdd.value &&
      typeof document !== 'undefined' &&
      !!formEl.value?.contains(document.activeElement),
    handler: onAdd
  })
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <MessageThread
      v-if="loading || notes.length"
      :loading="loading"
      timestamp-format="relative"
      :aria-label="copy.notesOf(name)"
    >
      <MessageThread.Item
        v-for="note in notes"
        :key="note.id"
        type="note"
        from="agent"
        :author="note.author"
        :timestamp="note.at"
      >
        <p
          class="whitespace-pre-line"
          dir="auto"
        >
          {{ note.body }}
        </p>
      </MessageThread.Item>
    </MessageThread>

    <div
      ref="formEl"
      class="flex min-w-0 flex-col items-start gap-(--spacing-sm)"
    >
      <Field
        class="w-full"
        :invalid="missing"
        :disabled="loading"
      >
        <Field.Label>{{ copy.addNoteLabel }}</Field.Label>
        <Textarea
          v-model="draft"
          auto-resize
          :min-rows="3"
          dir="auto"
        />
        <Field.Description>{{ copy.notesHint }}</Field.Description>
        <Field.Error v-if="missing">{{ copy.noteMissing }}</Field.Error>
      </Field>
      <Button
        :label="copy.addNote"
        variant="secondary"
        size="medium"
        :loading="saving"
        :loading-label="copy.savingNote"
        :disabled="loading"
        :aria-keyshortcuts="
          canAdd && shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined
        "
        @click="onAdd"
      >
        {{ copy.addNote }}
        <Kbd
          v-if="canAdd"
          meta
          key-name="enter"
          size="small"
          aria-hidden="true"
        />
      </Button>
    </div>
  </div>
</template>
