<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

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
  const deleting = ref(false)

  let timer: ReturnType<typeof setTimeout> | undefined
  const afterRequest = (remove: () => void) => {
    deleting.value = true
    timer = setTimeout(() => {
      remove()
      deleting.value = false
    }, 700)
  }
  onBeforeUnmount(() => clearTimeout(timer))

  const removeChat = (id: string) =>
    afterRequest(() => {
      chats.value = chats.value.filter((chat) => chat.id !== id)
    })
  const removeProject = (id: string) =>
    afterRequest(() => {
      projects.value = projects.value.filter((project) => project.id !== id)
    })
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
        :deleting="deleting"
        @create="(event) => emit('create', event)"
        @remove="(_event, chat) => removeChat(chat.id)"
        @project-remove="(_event, project) => removeProject(project.id)"
      />
    </template>
  </ShellConsole>
</template>
