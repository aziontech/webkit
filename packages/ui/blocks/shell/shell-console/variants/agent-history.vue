<script setup lang="ts">
  import { ref } from 'vue'

  import AgentHistory from '../parts/agent-history.vue'
  import {
    sampleAgentChats,
    sampleAgentHistoryNow,
    sampleAgentOpenKeys,
    sampleAgentProjects,
    sampleShellConsole
  } from '../sample'
  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    create: [event: MouseEvent]
  }>()

  const chats = ref(sampleAgentChats)
  const projects = ref(sampleAgentProjects)
  const openKeys = ref(sampleAgentOpenKeys)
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
        v-model:items="chats"
        v-model:projects="projects"
        v-model:open-keys="openKeys"
        :now="sampleAgentHistoryNow"
        @create="(event) => emit('create', event)"
      />
    </template>
  </ShellConsole>
</template>
