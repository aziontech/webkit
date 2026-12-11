<script setup>
  import PromptInput from '@aziontech/ui/prompt-input'
  import { ref } from 'vue'

  const model = ref('sol')
  const models = [{ value: 'sol', label: 'Sol 6.1' }]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <PromptInput
      voice
      disabled
      disabled-reason="The AI assistant is paused for maintenance until 14:00 UTC. Your draft is kept."
    >
      <template #actions>
        <PromptInput.AttachButton />
      </template>
      <template #end>
        <PromptInput.DictateButton transcriber="app" />
      </template>
      <template #footer>
        <PromptInput.ModelPicker
          v-model="model"
          :models="models"
        />
      </template>
    </PromptInput>
  </div>
</template>
