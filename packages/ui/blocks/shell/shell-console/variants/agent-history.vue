<script setup lang="ts">
  import AgentHistory from '../parts/agent-history.vue'
  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    create: [event: MouseEvent]
  }>()
</script>

<template>
  <ShellConsole
    :navigation="[]"
    @sign-out="(event) => emit('sign-out', event)"
  >
    <template #sidebar-header>
      <AgentHistory @create="(event) => emit('create', event)" />
    </template>
  </ShellConsole>
</template>
