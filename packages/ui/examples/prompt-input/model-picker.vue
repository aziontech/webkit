<script setup>
  import PromptInput from '@aziontech/ui/prompt-input'
  import { ref } from 'vue'

  const prompt = ref('')
  const model = ref('azion-auto')
  const favorites = ref(['azion-auto'])
  const settings = ref(['fast'])
  const access = ref('supervised')

  const providers = [
    { value: 'azion', label: 'Azion AI', icon: 'az az-azion text-(--primary)' },
    { value: 'anthropic', label: 'Anthropic', icon: 'az-color az-claude' },
    { value: 'openai', label: 'OpenAI', icon: 'az-color az-openai' }
  ]
  const models = [
    {
      value: 'azion-auto',
      label: 'Azion Auto',
      provider: 'azion',
      description: 'AI Gateway router'
    },
    { value: 'claude-sonnet-4', label: 'Claude Sonnet 4', provider: 'anthropic' },
    { value: 'gpt-5-2', label: 'GPT-5.2', provider: 'openai' }
  ]
  const toggles = [{ value: 'fast', label: 'Fast mode' }]
  const accessModes = [
    {
      value: 'supervised',
      label: 'Supervised',
      icon: 'az az-lock',
      description: 'Ask before commands and file changes.'
    },
    {
      value: 'full',
      label: 'Full access',
      icon: 'az az-lock-open',
      description: 'Allow commands and edits without prompts.'
    }
  ]
  const project = ref('acme-store')
  const projects = [
    { value: 'acme-store', label: 'acme-store', description: 'Storefront and checkout' },
    { value: 'docs-site', label: 'docs-site', description: 'Product documentation' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <PromptInput
      v-model="prompt"
      placeholder="Describe the change"
      aria-label="Message the coding agent"
      :min-rows="2"
      :max-rows="6"
    >
      <template #footer>
        <PromptInput.ContextPicker
          v-model="project"
          :options="projects"
          placeholder="Choose project"
        />
      </template>
      <template #end>
        <PromptInput.ModelPicker
          v-model="model"
          v-model:favorite-keys="favorites"
          v-model:toggle-keys="settings"
          :providers="providers"
          :models="models"
          :toggles="toggles"
        >
          <template #footer>
            <PromptInput.AccessPicker
              v-model="access"
              title="Agent permissions"
              :options="accessModes"
            />
          </template>
        </PromptInput.ModelPicker>
      </template>
    </PromptInput>
  </div>
</template>
