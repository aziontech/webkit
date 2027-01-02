<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const endpoint = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Webhook URL</Field.Label>
    <Input
      v-model="endpoint"
      type="url"
      autocomplete="off"
      :spellcheck="false"
      placeholder="https://example.com/hooks"
    />
    <Field.Description>Azion sends a POST request here after each deploy.</Field.Description>
  </Field>
</template>
