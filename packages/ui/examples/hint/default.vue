<script setup>
  import Field from '@aziontech/ui/field'
  import Hint from '@aziontech/ui/hint'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const secret = ref('')
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label>
      Secret value
      <Hint content="Values are encrypted at rest and never displayed again after saving." />
    </Field.Label>
    <Input
      v-model="secret"
      type="password"
      autocomplete="off"
    />
  </Field>
</template>
