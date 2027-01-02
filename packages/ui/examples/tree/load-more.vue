<script setup>
  import Tree from '@aziontech/ui/tree'
  import { computed, ref } from 'vue'

  const folder = (name) => ({
    id: name,
    label: name,
    icon: 'az az-folder',
    children: [{ id: `${name}/index.html`, label: 'index.html', icon: 'az az-file' }]
  })

  const pages = [
    ['assets', 'docs', 'images'],
    ['scripts', 'styles']
  ]

  const items = ref(pages[0].map(folder))
  const error = ref('')
  const loadingMore = ref(false)
  const failNext = ref(true)

  const moreRows = computed(() => items.value.length < pages.flat().length)

  const loadNextPage = () => {
    error.value = ''
    loadingMore.value = true
    setTimeout(() => {
      loadingMore.value = false
      if (failNext.value) {
        failNext.value = false
        error.value = 'Could not load more folders.'
        return
      }
      items.value = [...items.value, ...pages[1].map(folder)]
    }, 800)
  }
</script>

<template>
  <div class="max-w-(--container-sm)">
    <Tree
      :items="items"
      :error="error"
      :more-rows="moreRows && !error"
      :loading-more="loadingMore"
      aria-label="Bucket folders"
      @load-more="loadNextPage"
      @retry="loadNextPage"
    />
  </div>
</template>
