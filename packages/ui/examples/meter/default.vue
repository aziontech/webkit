<script setup>
  import Meter from '@aziontech/ui/meter'

  const bytes = (value) => `${(value / 1e9).toLocaleString('en', { maximumFractionDigits: 1 })} GB`
</script>

<template>
  <Meter
    class="max-w-md"
    label="Storage used"
    :value="7.2e9"
    :max="10e9"
    :format-value="bytes"
    description="The account limit is 10 GB. Uploads fail once the bucket is full."
  />
</template>
