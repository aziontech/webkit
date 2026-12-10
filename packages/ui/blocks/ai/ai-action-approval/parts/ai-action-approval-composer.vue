<script setup lang="ts">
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
  import { type AiChatSendContent, contentOf } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref } from 'vue'

  import { ACTION_APPROVAL_COPY, type ActionApprovalCopy } from '../action-approval-copy'

  const props = withDefaults(
    defineProps<{
      state: PromptInputStatus
      attachable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ActionApprovalCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, content: AiChatSendContent]
    stop: [event: MouseEvent]
    'voice-start': [event: MouseEvent]
  }>()

  const prompt = ref('')
  const files = ref<PromptInputFile[]>([])
  const modelKey = ref('auto')
  const modeKey = ref('medium')
  const contextKey = ref('storefront')
  const toolKeys = ref<string[]>([])
  const voiceActive = ref(false)

  const copy = computed<ActionApprovalCopy>(() => ({ ...ACTION_APPROVAL_COPY, ...props.labels }))

  const models = computed<PromptInputMenuOption[]>(() => [
    { value: 'auto', label: copy.value.modelAuto, description: copy.value.modelAutoDescription },
    { value: 'fast', label: copy.value.modelFast, description: copy.value.modelFastDescription },
    {
      value: 'thinking',
      label: copy.value.modelThinking,
      description: copy.value.modelThinkingDescription
    }
  ])
  const modes = computed<PromptInputMenuOption[]>(() => [
    { value: 'low', label: copy.value.effortLow },
    { value: 'medium', label: copy.value.effortMedium },
    { value: 'high', label: copy.value.effortHigh }
  ])
  const contexts = computed<PromptInputMenuOption[]>(() => [
    {
      value: 'storefront',
      label: copy.value.contextStorefront,
      description: copy.value.contextStorefrontDescription
    },
    {
      value: 'docs-site',
      label: copy.value.contextDocsSite,
      description: copy.value.contextDocsSiteDescription
    }
  ])
  const tools = computed<PromptInputMenuOption[]>(() => [
    { value: 'web-search', label: copy.value.webSearch, icon: 'az az-globe' },
    { value: 'deep-research', label: copy.value.deepResearch, icon: 'az az-lightbulb' },
    { value: 'create-image', label: copy.value.createImage, icon: 'az az-image' }
  ])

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
  <PromptInput
    v-model="prompt"
    v-model:files="files"
    :status="state"
    :max-files="4"
    :max-file-size="10485760"
    accept="image/*,application/pdf"
    voice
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
        :tools="tools"
      />
    </template>
    <template #end>
      <PromptInputModelPicker
        v-model="modelKey"
        v-model:mode="modeKey"
        :models="models"
        :modes="modes"
        :mode-label="copy.effort"
      />
      <PromptInputDictateButton />
    </template>
    <template #footer>
      <PromptInputContextPicker
        v-model="contextKey"
        :options="contexts"
        :placeholder="copy.chooseProject"
      />
    </template>
  </PromptInput>
</template>
