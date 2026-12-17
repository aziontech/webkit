<script setup>
  import Button from '@aziontech/ui/button'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { ref } from 'vue'

  const open = ref(false)
</script>

<template>
  <Button
    label="Open loading palette"
    variant="primary"
    @click="open = true"
  />

  <CommandRoot
    v-model:open="open"
    shortcut=""
    loading
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList />
  </CommandRoot>
</template>
