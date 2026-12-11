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

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'
  import { sampleProviders } from './ai-chat-drawer.sample'

  const props = withDefaults(
    defineProps<{
      state: PromptInputStatus
      queueable: boolean
      hydrating: boolean
      empty: boolean
      accept: string
      maxFiles: number
      maxFileSize: number
      attachable: boolean
      voice: boolean
      models: PromptInputMenuOption[]
      modes: PromptInputMenuOption[]
      contexts: PromptInputMenuOption[]
      speeds: PromptInputMenuOption[]
      accessModes: PromptInputMenuOption[]
      tools: PromptInputMenuOption[]
      /** The field's placeholder, naming what the conversation is about. */
      placeholder: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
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
  const modeKey = defineModel<string>('modeKey', { required: true })
  const contextKey = defineModel<string>('contextKey', { required: true })
  const toolKeys = defineModel<string[]>('toolKeys', { required: true })
  const accessKey = defineModel<string>('accessKey', { required: true })
  const speedKey = defineModel<string>('speedKey', { required: true })
  const ultracode = defineModel<boolean>('ultracode', { required: true })
  const favoriteKeys = defineModel<string[]>('favoriteKeys', { required: true })
  const voiceActive = defineModel<boolean>('voiceActive', { required: true })

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))

  const inputEl = ref<InstanceType<typeof PromptInput> | null>(null)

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
    :max-rows="4"
    :voice="voice"
    :voice-active="voiceActive"
    :placeholder="placeholder"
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
            v-if="speeds.length"
            v-model="speedKey"
            :options="speeds"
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
            v-if="accessModes.length"
            v-model="accessKey"
            :options="accessModes"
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
        v-model="contextKey"
        :options="contexts"
        :placeholder="copy.chooseProject"
      />
    </template>
    <template
      v-if="empty"
      #hint
      >{{ copy.disclaimer }}</template
    >
  </PromptInput>
</template>
