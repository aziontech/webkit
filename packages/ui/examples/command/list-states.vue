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
  const state = ref('ready')
  const shown = ref(3)

  const items = computed(() =>
    state.value === 'ready'
      ? projects
          .slice(0, shown.value)
          .map((name) => ({ value: name, label: name, group: 'Projects' }))
      : []
  )

  function show(next) {
    state.value = next
    shown.value = 3
    open.value = true
  }

  function loadMore() {
    shown.value = projects.length
  }
</script>

<template>
  <div class="flex flex-wrap gap-(--spacing-xs)">
    <Button
      label="Loading"
      variant="outline"
      @click="show('loading')"
    />
    <Button
      label="Failed"
      variant="outline"
      @click="show('error')"
    />
    <Button
      label="No data"
      variant="outline"
      @click="show('empty')"
    />
    <Button
      label="Load more"
      variant="outline"
      @click="show('ready')"
    />
  </div>

  <CommandRoot
    v-model:open="open"
    shortcut=""
    :items="items"
    :loading="state === 'loading'"
    :error="state === 'error' ? 'Could not load the projects.' : ''"
    :more-rows="state === 'ready' && shown < projects.length"
    :more-count="projects.length - shown"
    empty-title="No projects yet"
    empty-description="Create a project to see it here."
    no-match="No project matches your search."
    @retry="state = 'ready'"
    @load-more="loadMore"
  >
    <CommandInput placeholder="Search projects…" />
    <CommandList />
  </CommandRoot>
</template>
