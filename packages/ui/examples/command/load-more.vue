<script setup>
  import Button from '@aziontech/ui/button'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { computed, ref } from 'vue'

  const projects = [
    'acme-store',
    'docs-site',
    'site-assets',
    'staging-api',
    'production-api',
    'marketing-site'
  ]

  const open = ref(false)
  const shown = ref(3)

  const items = computed(() =>
    projects.slice(0, shown.value).map((name) => ({ value: name, label: name, group: 'Projects' }))
  )

  function show() {
    shown.value = 3
    open.value = true
  }
</script>

<template>
  <Button
    label="Open project list"
    variant="primary"
    @click="show"
  />

  <CommandRoot
    v-model:open="open"
    shortcut=""
    :items="items"
    :more-rows="shown < projects.length"
    :more-count="projects.length - shown"
    @load-more="shown = projects.length"
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList />
  </CommandRoot>
</template>
