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

  const pages = [
    ['assets', 'docs', 'images'],
    ['scripts', 'styles']
  ]

  const loaded = ref(pages[0].map(folder))
  const query = ref('')
  const error = ref('')
  const loadingMore = ref(false)
  const failNext = ref(true)

  const items = computed(() =>
    loaded.value.filter((item) => item.label.includes(query.value.trim().toLowerCase()))
  )
  const noMatch = computed(() =>
    query.value.trim() ? `No folders match “${query.value.trim()}”.` : ''
  )
  const moreRows = computed(() => loaded.value.length < pages.flat().length)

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
      loaded.value = [...loaded.value, ...pages[1].map(folder)]
    }, 800)
  }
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
      :error="error"
      :no-match="noMatch"
      :more-rows="moreRows && !error"
      :loading-more="loadingMore"
      aria-label="Bucket folders"
      @load-more="loadNextPage"
      @retry="loadNextPage"
    />
  </div>
</template>
