<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const name = ref('')
  const email = ref('')
</script>

<template>
  <Field.Group class="max-w-(--container-md)">
    <Field orientation="responsive">
      <Field.Label class="@md:basis-32">Display name</Field.Label>
      <Input
        v-model="name"
        autocomplete="name"
      />
    </Field>
    <Field orientation="responsive">
      <Field.Label class="@md:basis-32">Billing email</Field.Label>
      <Input
        v-model="email"
        type="email"
        autocomplete="email"
      />
    </Field>
  </Field.Group>
</template>
