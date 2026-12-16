<script setup>
  import MultiSelect from '@aziontech/ui/multi-select'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  const state = ref('loading')
  const states = [
    { label: 'Loading', value: 'loading' },
    { label: 'Error', value: 'error' },
    { label: 'Empty', value: 'empty' },
    { label: 'More', value: 'more' }
  ]
  const value = ref([])
  const domains = ref([
    { value: 'example.com', label: 'example.com' },
    { value: 'app.example.com', label: 'app.example.com' },
    { value: 'api.example.com', label: 'api.example.com' }
  ])
  const options = computed(() => (state.value === 'more' ? domains.value : []))
  const moreRows = computed(() => state.value === 'more' && domains.value.length < 6)
  const error = computed(() => (state.value === 'error' ? 'Could not load the domains.' : ''))
  const onRetry = () => {
    state.value = 'loading'
  }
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
  <div class="flex w-full max-w-80 flex-col gap-(--spacing-sm)">
    <ToggleGroup
      v-model="state"
      :options="states"
      aria-label="List state"
      size="small"
    />
    <MultiSelect
      v-model="value"
      searchable
      :options="options"
      placeholder="Select domains"
      aria-label="Domains"
    >
      <MultiSelect.Trigger />
      <MultiSelect.Content
        :loading="state === 'loading'"
        :error="error"
        :more-rows="moreRows"
        :more-count="3"
        empty-title="No domains yet"
        empty-description="Add a domain to pick it here."
        @retry="onRetry"
        @load-more="onLoadMore"
      />
    </MultiSelect>
  </div>
</template>
