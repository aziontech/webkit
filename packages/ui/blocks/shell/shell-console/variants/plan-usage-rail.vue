<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleShellConsole } from '../sample'
  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{ 'sign-out': [event: MouseEvent | KeyboardEvent] }>()

  const navigationOpen = ref(false)
</script>

<template>
  <ShellConsole
    v-bind="sampleShellConsole"
    v-model:navigation-open="navigationOpen"
    @sign-out="(event) => emit('sign-out', event)"
  />
</template>
