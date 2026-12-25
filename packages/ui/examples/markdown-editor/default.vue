<script setup>
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
  import alexMorganAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
  import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
  import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import MarkdownEditor from '@aziontech/ui/markdown-editor'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { ref } from 'vue'

  const editor = ref(null)
  const reply = ref('')
  const attached = ref([])
  const scheduled = ref('')
  const sent = ref([])
  const people = [
    {
      value: 'jane.doe',
      label: 'Jane Doe',
      description: 'jane.doe@example.com',
      avatar: janeDoeAvatar
    },
    {
      value: 'john.smith',
      label: 'John Smith',
      description: 'john.smith@example.com',
      avatar: johnSmithAvatar
    },
    {
      value: 'alex.morgan',
      label: 'Alex Morgan',
      description: 'alex.morgan@example.com',
      avatar: alexMorganAvatar
    },
    {
      value: 'priya.patel',
      label: 'Priya Patel',
      description: 'priya.patel@example.com',
      avatar: priyaPatelAvatar
    },
    { value: 'sam.lee', label: 'Sam Lee', description: 'sam.lee@example.com', avatar: samLeeAvatar }
  ]
  const schedules = {
    tomorrow: 'Tomorrow at 9:00 AM',
    monday: 'Monday at 9:00 AM'
  }
  const picker = useFilePicker({ multiple: true })

  const attach = async () => {
    const files = await picker.open()
    attached.value = [...attached.value, ...files.map((file) => file.name)]
  }
  const addEmoji = () => editor.value?.insert('👍')
  const schedule = (_event, value) => {
    scheduled.value = schedules[value] ?? ''
  }
  const send = () => {
    if (!reply.value.trim()) return
    sent.value = [
      ...sent.value,
      { text: reply.value, files: attached.value, when: scheduled.value }
    ]
    reply.value = ''
    attached.value = []
    scheduled.value = ''
  }
  const onKeydown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    if (event.currentTarget.closest('[data-mention-state=open]')) return
    event.preventDefault()
    send()
  }
</script>

<template>
  <div class="flex w-full max-w-(--container-3xl) flex-col gap-(--spacing-md)">
    <ul
      v-if="sent.length"
      class="flex flex-col gap-(--spacing-xs)"
      aria-label="Sent replies"
    >
      <li
        v-for="(message, index) in sent"
        :key="index"
        class="flex flex-col gap-(--spacing-2xs) rounded-(--shape-card) border border-(--border-default) p-(--spacing-sm)"
      >
        <StreamingResponse :content="message.text" />
        <span
          v-if="message.files.length || message.when"
          class="text-body-xs text-(--text-muted)"
          >{{
            [
              message.when && `Scheduled for ${message.when}`,
              message.files.length && `Attached: ${message.files.join(', ')}`
            ]
              .filter(Boolean)
              .join('. ')
          }}</span
        >
      </li>
    </ul>
    <Field>
      <Field.Label>Reply to Acme Inc.</Field.Label>
      <MarkdownEditor
        ref="editor"
        v-model="reply"
        placeholder="Write a reply. Type @ to mention a teammate."
        :mentions="people"
        :min-rows="3"
        @keydown="onKeydown"
      >
        <template #footer>
          <Tooltip content="Attach files">
            <IconButton
              icon="az az-plus"
              aria-label="Attach files"
              variant="ghost"
              size="medium"
              @click="attach"
            />
          </Tooltip>
          <Tooltip content="Add a reaction">
            <IconButton
              icon="az az-face-smile"
              aria-label="Add a reaction"
              variant="ghost"
              size="medium"
              @click="addEmoji"
            />
          </Tooltip>
          <span
            v-if="attached.length || scheduled"
            class="min-w-0 truncate text-body-xs text-(--text-muted)"
            >{{ [scheduled, attached.join(', ')].filter(Boolean).join(', ') }}</span
          >
          <div
            class="ms-auto flex items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-sm)"
          >
            <DropdownMenuRoot @select="schedule">
              <DropdownMenuTrigger>
                <IconButton
                  icon="az az-clock"
                  aria-label="Schedule the reply"
                  variant="ghost"
                  size="medium"
                />
              </DropdownMenuTrigger>
              <DropdownMenuGroup>
                <DropdownMenuItem
                  value="tomorrow"
                  :label="schedules.tomorrow"
                />
                <DropdownMenuItem
                  value="monday"
                  :label="schedules.monday"
                />
              </DropdownMenuGroup>
            </DropdownMenuRoot>
            <Tooltip content="Send reply">
              <IconButton
                icon="az az-send"
                aria-label="Send reply"
                variant="primary"
                size="medium"
                :disabled="!reply.trim()"
                disabled-reason="Write a reply to send it"
                @click="send"
              />
            </Tooltip>
          </div>
        </template>
      </MarkdownEditor>
      <Field.Description class="self-end">Shift + Enter to add a new line</Field.Description>
    </Field>
  </div>
</template>
