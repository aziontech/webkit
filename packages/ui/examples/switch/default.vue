<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const notifications = ref(false)
</script>

<template>
  <Field orientation="horizontal">
    <Switch v-model="notifications" />
    <Field.Label>Email notifications</Field.Label>
  </Field>
</template>
