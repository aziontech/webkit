<script setup>
  import Field from '@aziontech/ui/field'
  import Textarea from '@aziontech/ui/textarea'
  import { ref } from 'vue'

  const reason = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Reason for the change</Field.Label>
    <Textarea
      v-model="reason"
      resize="none"
    />
  </Field>
</template>
