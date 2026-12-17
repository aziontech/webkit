<script setup>
  import Button from '@aziontech/ui/button'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { ref } from 'vue'

  const items = ['acme-store', 'docs-site', 'site-assets'].map((name) => ({
    value: name,
    label: name,
    group: 'Projects'
  }))

  const open = ref(false)
</script>

<template>
  <Button
    label="Open project search"
    variant="primary"
    @click="open = true"
  />

  <CommandRoot
    v-model:open="open"
    shortcut=""
    :items="items"
    no-match="No project matches your search."
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList />
  </CommandRoot>
</template>
