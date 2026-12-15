<script setup lang="ts">
  import { ref } from 'vue'

  import ShellConsole from '../shell-console.vue'

  const emit = defineEmits<{ 'sign-out': [event: MouseEvent | KeyboardEvent] }>()

  const navigationOpen = ref(false)
</script>

<template>
  <ShellConsole
    v-model:navigation-open="navigationOpen"
    @sign-out="(event) => emit('sign-out', event)"
  />
</template>
