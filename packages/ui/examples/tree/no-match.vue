<script setup>
  import Input from '@aziontech/ui/input'
  import Tree from '@aziontech/ui/tree'
  import { computed, ref } from 'vue'

  const folder = (name) => ({
    id: name,
    label: name,
    icon: 'az az-folder',
    children: [{ id: `${name}/index.html`, label: 'index.html', icon: 'az az-file' }]
  })

  const folders = ['assets', 'docs', 'images', 'scripts', 'styles'].map(folder)
  const query = ref('logs')

  const items = computed(() =>
    folders.filter((item) => item.label.includes(query.value.trim().toLowerCase()))
  )
  const noMatch = computed(() =>
    query.value.trim() ? `No folders match “${query.value.trim()}”.` : ''
  )
</script>

<template>
  <div class="flex max-w-(--container-sm) flex-col gap-(--spacing-sm)">
    <Input
      v-model="query"
      aria-label="Filter folders"
      placeholder="Filter folders"
    />
    <Tree
      :items="items"
      :no-match="noMatch"
      aria-label="Bucket folders"
    />
  </div>
</template>
