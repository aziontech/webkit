<script setup>
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import SplitButton from '@aziontech/ui/split-button'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  const items = [
    { label: 'Send and set pending', value: 'pending', icon: 'az az-clock' },
    { label: 'Send and set solved', value: 'solved', icon: 'az az-circle-check' }
  ]

  const formEl = ref(null)
  const reply = ref('')
  const sent = ref(0)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const send = () => {
    if (!reply.value.trim()) return
    sent.value += 1
    reply.value = ''
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Send',
    group: 'Reply',
    element: formEl,
    handler: send
  })
</script>

<template>
  <form
    ref="formEl"
    class="flex w-full max-w-(--container-xs) flex-col gap-(--spacing-sm)"
    @submit.prevent="send"
  >
    <Field>
      <Field.Label>Reply</Field.Label>
      <Textarea
        v-model="reply"
        :rows="3"
      />
    </Field>
    <div class="flex items-center justify-end gap-(--spacing-sm)">
      <span
        v-if="sent"
        class="text-body-sm text-(--text-muted)"
        >Replies sent: {{ sent }}</span
      >
      <SplitButton
        label="Send"
        icon="az az-send"
        size="medium"
        :items="items"
        :disabled="!reply.trim()"
        disabled-reason="Write a reply first."
        :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
        @click="send"
        @item-click="send"
      >
        <template #trailing>
          <Kbd
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </template>
      </SplitButton>
    </div>
  </form>
</template>
