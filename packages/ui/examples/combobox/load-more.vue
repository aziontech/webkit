<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import ComboboxLoadMore from '@aziontech/ui/combobox-load-more'
  import Field from '@aziontech/ui/field'
  import { onBeforeUnmount, ref } from 'vue'

  const regions = [
    { value: 'us-east', label: 'US East (Virginia)' },
    { value: 'us-west', label: 'US West (Oregon)' },
    { value: 'eu-west', label: 'Europe (Frankfurt)' },
    { value: 'ap-south', label: 'Asia Pacific (Singapore)' },
    { value: 'sa-east', label: 'South America (São Paulo)' },
    { value: 'ap-north', label: 'Asia Pacific (Tokyo)' }
  ]

  const origin = ref('')
  const pageSize = 3
  const options = ref(regions.slice(0, pageSize))
  const loadingMore = ref(false)
  let timer

  const loadMore = () => {
    loadingMore.value = true
    timer = setTimeout(() => {
      options.value = regions.slice(0, options.value.length + pageSize)
      loadingMore.value = false
    }, 400)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Origin region</Field.Label>
    <Combobox
      v-model="origin"
      :options="options"
      :allow-custom="false"
      placeholder="Search regions"
    >
      <template #load-more>
        <ComboboxLoadMore
          :more-rows="options.length < regions.length"
          :loading-more="loadingMore"
          :more-count="Math.min(pageSize, regions.length - options.length)"
          @load-more="loadMore"
        />
      </template>
    </Combobox>
    <Field.Description>Load more appends the next page of regions.</Field.Description>
  </Field>
</template>
