<script setup lang="ts">
  import AgentHistory from '../parts/agent-history.vue'
  import { sampleShellConsole } from '../sample'
  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    create: [event: MouseEvent]
  }>()
</script>

<template>
  <ShellConsole
    v-bind="sampleShellConsole"
    activity-key="ai"
    @sign-out="(event) => emit('sign-out', event)"
  >
    <template #activity-panel="{ id }">
      <AgentHistory
        v-if="id === 'ai'"
        @create="(event) => emit('create', event)"
      />
    </template>
  </ShellConsole>
</template>
