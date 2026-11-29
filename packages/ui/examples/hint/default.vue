<script setup>
  import Field from '@aziontech/ui/field'
  import Hint from '@aziontech/ui/hint'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const cacheKey = ref('')
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>
      Cache key
      <Hint content="Requests with the same cache key share one cached response." />
    </Field.Label>
    <Input v-model="cacheKey" />
  </Field>
</template>
