<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { onBeforeUnmount, ref } from 'vue'

  const regions = [
    { value: 'us-east', label: 'US East (Virginia)' },
    { value: 'us-west', label: 'US West (Oregon)' },
    { value: 'eu-west', label: 'Europe (Frankfurt)' },
    { value: 'ap-south', label: 'Asia Pacific (Singapore)' }
  ]

  const region = ref('')
  const options = ref([])
  const error = ref('Could not load the regions.')
  const loading = ref(false)
  let timer

  const retry = () => {
    error.value = ''
    loading.value = true
    timer = setTimeout(() => {
      options.value = regions
      loading.value = false
    }, 400)
  }

  onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>Region</Field.Label>
    <Combobox
      v-model="region"
      :options="options"
      :error="error"
      :loading="loading"
      :allow-custom="false"
      placeholder="Search regions"
      @retry="retry"
    />
    <Field.Description>The first request failed: Try again repeats it.</Field.Description>
  </Field>
</template>
