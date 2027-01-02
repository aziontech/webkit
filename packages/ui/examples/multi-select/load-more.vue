<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import { computed, ref } from 'vue'

  const value = ref([])
  const domains = ref([
    { value: 'example.com', label: 'example.com' },
    { value: 'app.example.com', label: 'app.example.com' },
    { value: 'api.example.com', label: 'api.example.com' }
  ])
  const moreRows = computed(() => domains.value.length < 6)
  const onLoadMore = () => {
    domains.value = [
      ...domains.value,
      { value: 'docs.example.com', label: 'docs.example.com' },
      { value: 'cdn.example.com', label: 'cdn.example.com' },
      { value: 'example.org', label: 'example.org' }
    ]
  }
</script>

<template>
  <div class="w-full max-w-80">
    <MultiSelect
      v-model="value"
      searchable
      :options="domains"
      placeholder="Select domains"
      aria-label="Domains"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content
        :more-rows="moreRows"
        :more-count="3"
        @load-more="onLoadMore"
      />
    </MultiSelect>
  </div>
</template>
