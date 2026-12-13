<script setup lang="ts">
  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{ 'sign-out': [event: MouseEvent | KeyboardEvent] }>()
</script>

<template>
  <ShellConsole
    agent-href=""
    :system-status="null"
    @sign-out="(event) => emit('sign-out', event)"
  />
</template>
