<script setup>
  import Field from '@aziontech/ui/field'
  import Textarea from '@aziontech/ui/textarea'
  import { ref } from 'vue'

  const rules = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Redirect rules</Field.Label>
    <Textarea
      v-model="rules"
      resize="horizontal"
    />
  </Field>
</template>
