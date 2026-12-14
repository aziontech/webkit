<script setup>
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { ref } from 'vue'

  const theme = ref('dark')
</script>

<template>
  <ThemePicker
    v-model="theme"
    aria-label="Theme"
    disabled
    class="max-w-(--container-md)"
  />
</template>
