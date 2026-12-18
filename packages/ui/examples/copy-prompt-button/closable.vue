<script setup>
  import claudeSymbol from '@aziontech/ui/assets/claude-symbol-color.svg'
  import codexSymbol from '@aziontech/ui/assets/codex-symbol-mono.svg'
  import cursorSymbol from '@aziontech/ui/assets/cursor-symbol-mono.svg'
  import geminiSymbol from '@aziontech/ui/assets/gemini-symbol-color.svg'
  import Button from '@aziontech/ui/button'
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import { nextTick, ref } from 'vue'

  const prompt = 'Set up the Azion CLI, connect the Azion docs over MCP and link this project.'
  const agents = [
    { name: 'Claude', logo: claudeSymbol },
    { name: 'Codex', logo: codexSymbol },
    { name: 'Gemini', logo: geminiSymbol },
    { name: 'Cursor', logo: cursorSymbol }
  ]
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
      ref="chipEl"
      v-model:open="open"
      :value="prompt"
      label="Onboard your agent"
      :agents="agents"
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
