<script setup>
  import Field from '@aziontech/ui/field'
  import Textarea from '@aziontech/ui/textarea'
  import { ref } from 'vue'

  const notes = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-md)">
    <Field.Label>Incident notes</Field.Label>
    <Textarea
      v-model="notes"
      resize="both"
    />
  </Field>
</template>
