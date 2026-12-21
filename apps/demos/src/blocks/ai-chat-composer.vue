<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type {
    PromptInputFile,
    PromptInputMenuOption,
    PromptInputStatus
  } from '@aziontech/ui/prompt-input'
  import PromptInputAccessPicker from '@aziontech/ui/prompt-input-access-picker'
  import PromptInputAttachButton from '@aziontech/ui/prompt-input-attach-button'
  import PromptInputContextPicker from '@aziontech/ui/prompt-input-context-picker'
  import PromptInputDictateButton from '@aziontech/ui/prompt-input-dictate-button'
  import PromptInputModelPicker from '@aziontech/ui/prompt-input-model-picker'
  import PromptInput from '@aziontech/ui/prompt-input-root'
  import PromptQueue, { type PromptQueueItem } from '@aziontech/ui/prompt-queue'
  import {
    type AiChatConnection,
    type AiChatInterruptError,
    interruptErrorText
  } from '@aziontech/ui/utils/ai-chat'
  import { computed, nextTick, ref } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import { sampleProviders } from './ai-chat.sample'
  import AiChatConnectionStatus from './ai-chat-connection-status.vue'

  const props = withDefaults(
    defineProps<{
      state: PromptInputStatus
      queueable: boolean
      hydrating: boolean
      accept: string
      maxFiles: number
      maxFileSize: number
      attachable: boolean
      voice: boolean
      models: PromptInputMenuOption[]
      modes: PromptInputMenuOption[]
      contexts: PromptInputMenuOption[]
      toggles: PromptInputMenuOption[]
      accessModes: PromptInputMenuOption[]
      tools: PromptInputMenuOption[]
      connection: AiChatConnection
      resuming: boolean
      sessionGenerating: boolean
      loading: boolean
      interruptErrors: ReadonlyArray<AiChatInterruptError>
      retryable: boolean
      queued: PromptQueueItem[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    submit: [event: MouseEvent | KeyboardEvent, value: string]
    stop: [event: MouseEvent]
    'voice-start': [event: MouseEvent]
    'retry-interrupts': [event: MouseEvent]
    'remove-queued': [event: MouseEvent, id: string]
  }>()

  const prompt = defineModel<string>({ required: true })
  const files = defineModel<PromptInputFile[]>('files', { required: true })
  const modelKey = defineModel<string>('modelKey', { required: true })
  const toolKeys = defineModel<string[]>('toolKeys', { required: true })
  const modeKey = defineModel<string>('modeKey', { required: true })
  const contextKey = defineModel<string>('contextKey', { required: true })
  const accessKey = defineModel<string>('accessKey', { required: true })
  const toggleKeys = defineModel<string[]>('toggleKeys', { required: true })
  const favoriteKeys = defineModel<string[]>('favoriteKeys', { required: true })
  const voiceActive = defineModel<boolean>('voiceActive', { required: true })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const inputEl = ref<InstanceType<typeof PromptInput> | null>(null)

  function startVoice(event: MouseEvent) {
    voiceActive.value = true
    emit('voice-start', event)
  }

  function endVoice() {
    voiceActive.value = false
    void nextTick(() => inputEl.value?.focus())
  }

  defineExpose({ focus: (options?: { preventScroll?: boolean }) => inputEl.value?.focus(options) })
</script>

<template>
  <AiChatConnectionStatus
    :connection="connection"
    :resuming="resuming"
    :session-generating="sessionGenerating"
    :loading="loading"
    :labels="labels"
  />
  <Alert
    v-if="interruptErrors.length"
    severity="danger"
    size="small"
    :title="copy.answerNotSent"
    :action-label="retryable ? copy.retry : ''"
    @action="emit('retry-interrupts', $event)"
  >
    {{ interruptErrorText(interruptErrors) }}
  </Alert>
  <PromptQueue
    v-if="queued.length"
    :items="queued"
    @remove="(event, item) => emit('remove-queued', event, item.id)"
  />
  <PromptInput
    ref="inputEl"
    v-model="prompt"
    v-model:files="files"
    :status="state"
    :queueable="queueable"
    :disabled="hydrating"
    :accept="accept"
    :max-files="maxFiles"
    :max-file-size="maxFileSize"
    :max-length="4000"
    :voice="voice"
    :voice-active="voiceActive"
    @submit="(event, { value }) => emit('submit', event, value)"
    @stop="emit('stop', $event)"
    @voice-start="startVoice"
    @voice-end="endVoice"
  >
    <template
      v-if="attachable"
      #actions
    >
      <PromptInputAttachButton
        v-model="toolKeys"
        :tools="tools"
      />
    </template>
    <template #end>
      <PromptInputDictateButton />
    </template>
    <template #footer>
      <PromptInputContextPicker
        v-if="contexts.length"
        v-model="contextKey"
        :options="contexts"
        :placeholder="copy.chooseProject"
      />
      <PromptInputAccessPicker
        v-if="accessModes.length"
        v-model="accessKey"
        :options="accessModes"
      />
      <PromptInputModelPicker
        v-if="models.length"
        v-model="modelKey"
        v-model:mode="modeKey"
        v-model:favorite-keys="favoriteKeys"
        :providers="sampleProviders"
        :models="models"
        :modes="modes"
        v-model:toggle-keys="toggleKeys"
        :toggles="toggles"
        :mode-label="copy.effort"
        :mode-description="copy.effortDescription"
      />
    </template>
  </PromptInput>
</template>
