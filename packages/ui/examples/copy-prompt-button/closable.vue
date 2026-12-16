<script setup>
  import Button from '@aziontech/ui/button'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import { nextTick, ref } from 'vue'

  const prompt = 'Set up the Azion CLI, connect the Azion docs over MCP and link this project.'
  const open = ref(true)
  const chipEl = ref(null)

  async function showPrompt() {
    open.value = true
    await nextTick()
    chipEl.value?.$el?.querySelector('[data-slot="copy-prompt-button"]')?.focus()
  }
</script>

<template>
  <div class="flex flex-col items-start gap-(--spacing-sm)">
    <CopyPromptButton
      v-if="open"
      ref="chipEl"
      v-model:open="open"
      :value="prompt"
      label="Set up your coding agent"
      copied-label="Prompt copied"
      closable
    />
    <Button
      v-if="!open"
      label="Show the prompt again"
      variant="secondary"
      size="small"
      @click="showPrompt"
    />
  </div>
</template>
