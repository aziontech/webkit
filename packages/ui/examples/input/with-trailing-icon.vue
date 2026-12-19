<script setup>
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const query = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Search</Field.Label>
    <Input v-model="query">
      <template #trailing>
        <i class="az az-search" />
      </template>
    </Input>
  </Field>
</template>
