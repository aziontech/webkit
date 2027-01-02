<script setup>
  import Field from '@aziontech/ui/field'
  import Hint from '@aziontech/ui/hint'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const ttl = ref('3600')
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <span class="inline-flex w-fit items-center gap-(--spacing-2xs)">
      <Field.Label>Cache TTL</Field.Label>
      <Hint
        content="How many seconds the edge serves the cached copy before it asks the origin again."
        href="https://example.com/docs/cache-settings"
      />
    </span>
    <Input
      v-model="ttl"
      inputmode="numeric"
    />
    <Field.Description>In seconds.</Field.Description>
  </Field>
</template>
