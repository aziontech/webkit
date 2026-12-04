<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import MarkdownEditor from '@aziontech/ui/markdown-editor'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { ref } from 'vue'

  const reply = ref('')
  const attached = ref([])
  const sent = ref([])
  const people = [
    { value: 'jane.doe', label: 'Jane Doe', description: 'jane.doe@example.com' },
    { value: 'sam.lee', label: 'Sam Lee', description: 'sam.lee@example.com' }
  ]
  const picker = useFilePicker({ multiple: true })

  const attach = async () => {
    const files = await picker.open()
    attached.value = [...attached.value, ...files.map((file) => file.name)]
  }
  const send = () => {
    if (!reply.value.trim()) return
    sent.value = [...sent.value, { text: reply.value, files: attached.value }]
    reply.value = ''
    attached.value = []
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-md)">
    <ul
      v-if="sent.length"
      class="flex flex-col gap-(--spacing-xs) text-body-sm text-(--text-default)"
      aria-label="Sent replies"
    >
      <li
        v-for="(message, index) in sent"
        :key="index"
        class="rounded-(--shape-card) border border-(--border-muted) p-(--spacing-sm)"
      >
        {{ message.text }}
        <span
          v-if="message.files.length"
          class="block text-(--text-muted)"
          >Attached: {{ message.files.join(', ') }}</span
        >
      </li>
    </ul>
    <Field>
      <Field.Label>Reply to Acme Inc.</Field.Label>
      <MarkdownEditor
        v-model="reply"
        placeholder="Write a reply"
        :mentions="people"
      >
        <template #footer>
          <IconButton
            icon="az az-paperclip"
            aria-label="Attach files"
            variant="ghost"
            size="medium"
            @click="attach"
          />
          <span
            v-if="attached.length"
            class="min-w-0 truncate text-body-sm text-(--text-muted)"
            >{{ attached.join(', ') }}</span
          >
          <Button
            label="Send reply"
            size="medium"
            class="ms-auto"
            :disabled="!reply.trim()"
            @click="send"
          />
        </template>
      </MarkdownEditor>
    </Field>
  </div>
</template>
