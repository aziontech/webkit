<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const agent = ref('codex')
  const copied = ref('')
  const names = {
    'claude-code': 'Claude Code',
    cursor: 'Cursor',
    codex: 'Codex',
    'github-copilot': 'GitHub Copilot',
    'gemini-cli': 'Gemini CLI',
    'devin-desktop': 'Devin Desktop',
    opencode: 'OpenCode'
  }
</script>

<template>
  <div class="flex max-w-3xl flex-col gap-(--spacing-sm)">
    <AgentSetupCard
      v-model:agent="agent"
      title="Connect your agent to Acme Inc."
      description="Your token is in the setup below. Add the Acme MCP gateway to your agent, then give it a first task."
      mcp-url="https://mcp.example.com/azion"
      token="azion1a2b3c4d5e6f"
      prompt="Read the Azion docs through the MCP server, then deploy the acme-store repository as a new application. Ask before you create anything that bills."
      :closable="false"
      @copy-command="(_event, picked) => (copied = `the ${names[picked]} setup`)"
      @copy-prompt="(_event, picked) => (copied = `the first prompt for ${names[picked]}`)"
    />
    <p
      class="m-0 text-body-sm text-(--text-muted)"
      aria-live="polite"
    >
      Last copied: {{ copied || 'nothing yet' }}
    </p>
  </div>
</template>
