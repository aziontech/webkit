<script setup lang="ts">
  import Button from '@aziontech/ui/button'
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
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, nextTick, ref } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from './ai-chat.ai-chat-copy'
  import {
    sampleAccessModes,
    sampleContexts,
    sampleModes,
    sampleProviders,
    sampleSpeeds
  } from './ai-chat.sample'
  import AiChatVoice from './ai-chat-voice.vue'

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
      tools: PromptInputMenuOption[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    submit: [event: MouseEvent | KeyboardEvent, value: string]
    stop: [event: MouseEvent]
    'voice-start': [event: MouseEvent]
  }>()

  const prompt = defineModel<string>({ required: true })
  const files = defineModel<PromptInputFile[]>('files', { required: true })
  const modelKey = defineModel<string>('modelKey', { required: true })
  const toolKeys = defineModel<string[]>('toolKeys', { required: true })

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  const modeKey = ref('medium')
  const contextKey = ref('')
  const accessKey = ref('full')
  const speedKey = ref('standard')
  const ultracode = ref(false)
  const favoriteKeys = ref<string[]>(['gemini-4-neon', 'claude-opus-4-5'])
  const modes = sampleModes
  const contexts = sampleContexts

  const inputEl = ref<InstanceType<typeof PromptInput> | null>(null)
  const voiceActive = ref(false)

  function startVoice(event: MouseEvent) {
    voiceActive.value = true
    emit('voice-start', event)
  }

  function endVoice() {
    voiceActive.value = false
    void nextTick(() => inputEl.value?.focus())
  }

  defineExpose({ focus: () => inputEl.value?.focus() })
</script>

<template>
  <AiChatVoice
    v-if="voiceActive"
    :labels="labels"
    @send="(event, text) => emit('submit', event, text)"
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
      <PromptInputModelPicker
        v-if="models.length"
        v-model="modelKey"
        v-model:mode="modeKey"
        v-model:favorite-keys="favoriteKeys"
        :providers="sampleProviders"
        :models="models"
        :modes="modes"
        :mode-label="copy.thinkingLevel"
      >
        <template #footer>
          <ToggleGroup
            v-model="speedKey"
            :options="sampleSpeeds"
            size="small"
            :aria-label="copy.responseSpeed"
          />
          <Button
            :label="copy.ultracode"
            icon="az az-sparkles"
            :variant="ultracode ? 'secondary' : 'ghost'"
            size="small"
            :aria-pressed="ultracode"
            @click="ultracode = !ultracode"
          />
          <PromptInputAccessPicker
            v-model="accessKey"
            :options="sampleAccessModes"
          />
        </template>
      </PromptInputModelPicker>
      <PromptInputDictateButton />
    </template>
    <template
      v-if="contexts.length"
      #footer
    >
      <PromptInputContextPicker
        v-if="contexts.length"
        v-model="contextKey"
        :options="contexts"
        :placeholder="copy.chooseProject"
      />
    </template>
  </PromptInput>
</template>
