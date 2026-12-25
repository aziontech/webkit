<script setup>
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { ref } from 'vue'

  const theme = ref('system')
</script>

<template>
  <ThemePicker
    v-model="theme"
    aria-label="Theme"
    class="max-w-(--container-md)"
  />
</template>
