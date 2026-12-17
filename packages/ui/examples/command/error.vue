<script setup>
  import Button from '@aziontech/ui/button'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { computed, ref } from 'vue'

  const projects = ['acme-store', 'docs-site', 'site-assets']

  const open = ref(false)
  const failed = ref(true)

  const items = computed(() =>
    failed.value ? [] : projects.map((name) => ({ value: name, label: name, group: 'Projects' }))
  )

  function show() {
    failed.value = true
    open.value = true
  }
</script>

<template>
  <Button
    label="Open failed palette"
    variant="primary"
    @click="show"
  />

  <CommandRoot
    v-model:open="open"
    shortcut=""
    :items="items"
    :error="failed ? 'Could not load the projects.' : ''"
    @retry="failed = false"
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList />
  </CommandRoot>
</template>
