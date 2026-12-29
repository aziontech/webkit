<script setup>
  import Button from '@aziontech/ui/button'
  import PromptInput from '@aziontech/ui/prompt-input'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { ref } from 'vue'

  const prompt = ref('')
  const model = ref('azion-auto')
  const favorites = ref(['azion-auto'])
  const speed = ref('standard')
  const deep = ref(false)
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
  const speeds = [
    { value: 'standard', label: 'Standard' },
    { value: 'fast', label: 'Fast', icon: 'az az-bolt' }
  ]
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
          :providers="providers"
          :models="models"
        >
          <template #footer>
            <ToggleGroup
              v-model="speed"
              :options="speeds"
              size="small"
              aria-label="Response speed"
            />
            <Button
              label="Deep thinking"
              icon="az az-sparkles"
              :variant="deep ? 'secondary' : 'ghost'"
              size="small"
              :aria-pressed="deep"
              @click="deep = !deep"
            />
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
