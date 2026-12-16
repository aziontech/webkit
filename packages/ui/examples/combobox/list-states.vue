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

  const region = ref('')
  const failedOptions = ref([])
  const error = ref('Could not load the regions.')
  const loading = ref(false)

  const origin = ref('')
  const pageSize = 3
  const pagedOptions = ref(regions.slice(0, pageSize))
  const loadingMore = ref(false)

  const timers = new Set()
  const later = (run) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, 400)
    timers.add(timer)
  }

  const retry = () => {
    error.value = ''
    loading.value = true
    later(() => {
      failedOptions.value = regions
      loading.value = false
    })
  }

  const loadMore = () => {
    loadingMore.value = true
    later(() => {
      pagedOptions.value = regions.slice(0, pagedOptions.value.length + pageSize)
      loadingMore.value = false
    })
  }

  onBeforeUnmount(() => timers.forEach((timer) => clearTimeout(timer)))
</script>

<template>
  <div class="flex max-w-(--container-xs) flex-col gap-(--spacing-sm)">
    <Field>
      <Field.Label>Region</Field.Label>
      <Combobox
        v-model="region"
        :options="failedOptions"
        :error="error"
        :loading="loading"
        :allow-custom="false"
        placeholder="Search regions"
        @retry="retry"
      />
      <Field.Description>The first request failed: Try again repeats it.</Field.Description>
    </Field>
    <Field>
      <Field.Label>Origin region</Field.Label>
      <Combobox
        v-model="origin"
        :options="pagedOptions"
        :allow-custom="false"
        placeholder="Search regions"
      >
        <template #load-more>
          <ComboboxLoadMore
            :more-rows="pagedOptions.length < regions.length"
            :loading-more="loadingMore"
            :more-count="Math.min(pageSize, regions.length - pagedOptions.length)"
            @load-more="loadMore"
          />
        </template>
      </Combobox>
      <Field.Description>Load more appends the next page of regions.</Field.Description>
    </Field>
  </div>
</template>
