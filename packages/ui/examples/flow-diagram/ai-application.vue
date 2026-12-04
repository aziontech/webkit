<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'

  const groups = [
    { id: 'internet', title: 'Who connects', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'gcp', title: 'Google Cloud', icon: 'az-color az-google-cloud' },
    { id: 'services', title: 'Software services', type: 'saas' }
  ]
  const nodes = [
    { id: 'customers', title: 'Customers', type: 'user', description: 'Chat', group: 'internet' },
    {
      id: 'agents',
      title: 'AI agents',
      type: 'ai-agent',
      description: 'MCP server',
      group: 'internet'
    },
    { id: 'firewall', title: 'Firewall', icon: 'az az-firewall', group: 'azion' },
    {
      id: 'gateway',
      title: 'AI Gateway',
      icon: 'az az-ai-gateway',
      description: 'Routes and limits',
      group: 'azion'
    },
    {
      id: 'inference',
      title: 'AI Inference',
      icon: 'az az-ai-inference',
      description: 'Open models',
      group: 'azion'
    },
    {
      id: 'stream',
      title: 'Data Stream',
      icon: 'az az-data-stream',
      description: 'Prompts and answers',
      group: 'azion'
    },
    {
      id: 'vectors',
      title: 'Product knowledge',
      type: 'vector-database',
      icon: 'az-color az-google-alloydb',
      description: 'AlloyDB',
      group: 'gcp'
    },
    {
      id: 'llm',
      title: 'LLM provider',
      type: 'saas',
      icon: 'az-color az-openai',
      description: 'OpenAI',
      group: 'services'
    },
    {
      id: 'siem',
      title: 'SIEM',
      type: 'siem',
      icon: 'az-color az-splunk',
      description: 'Splunk',
      group: 'services'
    }
  ]
  const edges = [
    { from: 'customers', to: 'firewall' },
    { from: 'agents', to: 'firewall' },
    { from: 'firewall', to: 'gateway' },
    { from: 'gateway', to: 'inference' },
    { from: 'gateway', to: 'stream' },
    { from: 'gateway', to: 'llm', dashed: true },
    { from: 'inference', to: 'vectors' },
    { from: 'stream', to: 'siem' }
  ]
</script>

<template>
  <FlowDiagram
    movable
    show-controls
    :nodes="nodes"
    :groups="groups"
    :edges="edges"
    aria-label="Acme shopping assistant"
  />
</template>
