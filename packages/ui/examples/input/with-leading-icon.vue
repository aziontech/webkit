<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const domain = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Domain</Field.Label>
    <Input
      v-model="domain"
      placeholder="example.com"
      :spellcheck="false"
    >
      <template #leading>
        <i class="az az-globe" />
      </template>
    </Input>
  </Field>
</template>
