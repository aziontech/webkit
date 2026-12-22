<script setup>
  import ListState from '@aziontech/ui/list-state'
  import { ref } from 'vue'

  const regions = ref(['North America', 'South America', 'Europe'])
  const loadingMore = ref(false)
  const moreRows = ref(true)

  const onLoadMore = () => {
    loadingMore.value = true
    setTimeout(() => {
      regions.value = [...regions.value, 'Asia Pacific', 'Middle East']
      loadingMore.value = false
      moreRows.value = false
    }, 800)
  }
</script>

<template>
  <div
    class="flex w-full max-w-(--container-xs) flex-col rounded-(--shape-control) border border-(--border-default)"
  >
    <ul class="m-0 flex list-none flex-col p-(--spacing-2xs)">
      <li
        v-for="region in regions"
        :key="region"
        class="flex min-h-(--height-row-md) items-center px-(--spacing-xs) text-body-sm text-(--text-default)"
      >
        {{ region }}
      </li>
    </ul>
    <ListState
      :count="regions.length"
      :more-rows="moreRows"
      :more-count="2"
      :loading-more="loadingMore"
      @load-more="onLoadMore"
    />
  </div>
</template>
