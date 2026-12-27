<script setup lang="ts">
  import PromptInput from '@aziontech/ui/prompt-input'
  import { computed, ref } from 'vue'

  import { SHELL_AI_CHAT_COPY, type ShellAiChatCopy } from './shell-ai-chat.shell-ai-chat-copy'
  import type { ShellAiChatPickers } from './shell-ai-chat.vue'

  export interface ShellAiChatWelcomeProps {
    /** Name the greeting addresses. */
    name?: string
    /** What the model picker offers. Left out, or with no models, the composer has no picker. */
    pickers?: ShellAiChatPickers
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ShellAiChatCopy>
  }

  const props = withDefaults(defineProps<ShellAiChatWelcomeProps>(), {
    name: '',
    pickers: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, prompt: string]
  }>()

  const copy = computed<ShellAiChatCopy>(() => ({ ...SHELL_AI_CHAT_COPY, ...props.labels }))

  const prompt = ref('')
  const model = ref(props.pickers?.model ?? props.pickers?.models[0]?.value ?? '')
  const mode = ref(props.pickers?.mode ?? props.pickers?.modes?.[0]?.value ?? '')
  const favorites = ref<string[]>(props.pickers?.favorites ?? [])
  const settings = ref<string[]>([])
  const toggles = computed(() => [
    {
      value: 'ultracode',
      label: copy.value.ultracode,
      description: copy.value.ultracodeDescription
    }
  ])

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
      {{ copy.greeting(name) }}
    </h1>
    <PromptInput
      v-model="prompt"
      :aria-label="copy.messageAssistant"
      :placeholder="copy.askAnything"
      voice
      @submit="onSubmit"
    >
      <template #actions>
        <PromptInput.AttachButton />
      </template>
      <template #end>
        <PromptInput.DictateButton />
      </template>
      <template
        v-if="pickers?.models.length"
        #footer
      >
        <PromptInput.ModelPicker
          v-model="model"
          v-model:mode="mode"
          v-model:favorite-keys="favorites"
          v-model:toggle-keys="settings"
          :providers="pickers.providers"
          :models="pickers.models"
          :modes="pickers.modes"
          :toggles="toggles"
          :mode-label="copy.effort"
          :mode-description="copy.effortDescription"
        />
      </template>
      <template #hint>{{ copy.disclaimer }}</template>
    </PromptInput>
  </div>
</template>
