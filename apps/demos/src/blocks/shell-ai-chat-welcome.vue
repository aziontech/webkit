<script setup lang="ts">
  import PromptInput from '@aziontech/ui/prompt-input'
  import { ref } from 'vue'

  import { sampleModels, sampleModes, sampleProviders } from './shell-ai-chat.sample'

  export interface ShellAiChatWelcomeProps {
    /** Name the greeting addresses. */
    name?: string
  }

  withDefaults(defineProps<ShellAiChatWelcomeProps>(), { name: '' })

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, prompt: string]
  }>()

  const prompt = ref('')
  const model = ref('gemini-4')
  const mode = ref('medium')
  const favorites = ref<string[]>(['gemini-4', 'claude-opus'])
  const settings = ref<string[]>([])
  const toggles = [
    { value: 'ultracode', label: 'Ultracode', description: 'Plans and checks longer code changes' }
  ]

  function onSubmit(event: MouseEvent | KeyboardEvent, payload: { value: string }) {
    emit('send', event, payload.value)
    prompt.value = ''
  }
</script>

<template>
  <div
    data-testid="shell-ai-chat-welcome"
    class="mx-auto flex min-h-full w-full max-w-(--container-3xl) flex-col justify-center gap-(--spacing-lg) px-(--spacing-md) py-(--spacing-xl)"
  >
    <h1 class="text-center text-heading-lg text-(--text-default)">
      {{ name ? `What can I help with, ${name}?` : 'What can I help with?' }}
    </h1>
    <PromptInput
      v-model="prompt"
      aria-label="Message the assistant"
      placeholder="Ask anything"
      voice
      @submit="onSubmit"
    >
      <template #actions>
        <PromptInput.AttachButton />
      </template>
      <template #end>
        <PromptInput.DictateButton />
      </template>
      <template #footer>
        <PromptInput.ModelPicker
          v-model="model"
          v-model:mode="mode"
          v-model:favorite-keys="favorites"
          v-model:toggle-keys="settings"
          :providers="sampleProviders"
          :models="sampleModels"
          :modes="sampleModes"
          :toggles="toggles"
          mode-label="Effort"
          mode-description="More effort gives more complete answers, but takes longer and uses your limits faster."
        />
      </template>
      <template #hint>The AI assistant can make mistakes. Check important information.</template>
    </PromptInput>
  </div>
</template>
