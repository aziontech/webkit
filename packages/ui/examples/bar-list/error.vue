<script setup>
  import BarList from '@aziontech/ui/bar-list'
  import { ref } from 'vue'

  const failed = ref(true)
  const items = [
    { name: '/api/checkout', value: 48210 },
    { name: '/api/cart', value: 31620 },
    { name: '/static/app.js', value: 18930 }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-md)">
    <BarList
      :items="failed ? [] : items"
      aria-label="Top paths"
      :error="
        failed ? 'The analytics service did not answer. Check your connection and try again.' : ''
      "
      @retry="failed = false"
    />
  </div>
</template>
