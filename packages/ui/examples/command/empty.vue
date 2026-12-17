<script setup>
  import Button from '@aziontech/ui/button'
  import CommandEmpty from '@aziontech/ui/command-empty'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { ref } from 'vue'

  const open = ref(false)
</script>

<template>
  <Button
    label="Open empty palette"
    variant="primary"
    @click="open = true"
  />

  <CommandRoot
    v-model:open="open"
    shortcut=""
    empty-title="No projects yet"
    empty-description="Create a project to see it here."
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList>
      <CommandEmpty>No projects found.</CommandEmpty>
    </CommandList>
  </CommandRoot>
</template>
