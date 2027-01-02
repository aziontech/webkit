<script setup lang="ts">
  import { sampleShellConsole } from '../sample'
  import ShellConsole from '../shell-console.vue'
</script>

<template>
  <ShellConsole v-bind="sampleShellConsole" />
</template>
