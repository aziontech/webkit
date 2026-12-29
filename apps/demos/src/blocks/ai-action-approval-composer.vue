<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type {
    PromptInputFile,
    PromptInputMenuOption,
    PromptInputStatus
  } from '@aziontech/ui/prompt-input'
  import PromptInputAttachButton from '@aziontech/ui/prompt-input-attach-button'
  import PromptInputContextPicker from '@aziontech/ui/prompt-input-context-picker'
  import PromptInputDictateButton from '@aziontech/ui/prompt-input-dictate-button'
  import PromptInputModelPicker from '@aziontech/ui/prompt-input-model-picker'
  import PromptInput from '@aziontech/ui/prompt-input-root'
  import {
    type AiChatInterruptError,
    type AiChatSendContent,
    contentOf,
    interruptErrorText
  } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref } from 'vue'

  import { ACTION_APPROVAL_COPY, type ActionApprovalCopy } from './ai-action-approval.action-approval-copy'

  const props = withDefaults(
    defineProps<{
      state: PromptInputStatus
      attachable: boolean
      voice: boolean
      /** The app's option lists; an empty list leaves its control out. */
      options: {
        models: PromptInputMenuOption[]
        modes: PromptInputMenuOption[]
        contexts: PromptInputMenuOption[]
        tools: PromptInputMenuOption[]
      }
      interruptErrors: ReadonlyArray<AiChatInterruptError>
      retryable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ActionApprovalCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, content: AiChatSendContent]
    stop: [event: MouseEvent]
    'voice-start': [event: MouseEvent]
    'retry-interrupts': [event: MouseEvent]
  }>()

  const prompt = ref('')
  const files = ref<PromptInputFile[]>([])
  const modelKey = defineModel<string>('modelKey', { required: true })
  const modeKey = defineModel<string>('modeKey', { required: true })
  const contextKey = defineModel<string>('contextKey', { required: true })
  const toolKeys = defineModel<string[]>('toolKeys', { required: true })
  const voiceActive = defineModel<boolean>('voiceActive', { required: true })

  const copy = computed<ActionApprovalCopy>(() => ({ ...ACTION_APPROVAL_COPY, ...props.labels }))

  async function send(event: MouseEvent | KeyboardEvent, text: string) {
    const attached = files.value
    const picked = attached.flatMap((item) => (item.file instanceof File ? [item.file] : []))
    if ((!text.trim() && !picked.length) || props.state !== 'ready') return
    prompt.value = ''
    files.value = []
    try {
      emit('send', event, await contentOf(text, picked))
    } catch {
      prompt.value = text
      files.value = attached
    }
  }
</script>

<template>
  <Alert
    v-if="interruptErrors.length"
    severity="danger"
    size="small"
    :title="copy.decisionNotSent"
    :action-label="retryable ? copy.retry : ''"
    @action="emit('retry-interrupts', $event)"
  >
    {{ interruptErrorText(interruptErrors) }}
  </Alert>
  <PromptInput
    v-model="prompt"
    v-model:files="files"
    :status="state"
    :max-files="4"
    :max-file-size="10485760"
    accept="image/*,application/pdf"
    :voice="voice"
    :voice-active="voiceActive"
    @submit="(event, { value }) => send(event, value)"
    @stop="emit('stop', $event)"
    @voice-start="
      (event) => {
        voiceActive = true
        emit('voice-start', event)
      }
    "
    @voice-end="voiceActive = false"
  >
    <template
      v-if="attachable"
      #actions
    >
      <PromptInputAttachButton
        v-model="toolKeys"
        :tools="options.tools"
      />
    </template>
    <template #end>
      <PromptInputModelPicker
        v-if="options.models.length"
        v-model="modelKey"
        v-model:mode="modeKey"
        :models="options.models"
        :modes="options.modes"
        :mode-label="copy.thinkingLevel"
      />
      <PromptInputDictateButton />
    </template>
    <template
      v-if="options.contexts.length"
      #footer
    >
      <PromptInputContextPicker
        v-model="contextKey"
        :options="options.contexts"
        :placeholder="copy.chooseProject"
      />
    </template>
  </PromptInput>
</template>
