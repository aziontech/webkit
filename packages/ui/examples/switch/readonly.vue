<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const backups = ref(true)
</script>

<template>
  <Field
    orientation="horizontal"
    class="max-w-(--container-xs)"
  >
    <Switch
      v-model="backups"
      readonly
    />
    <Field.Content>
      <Field.Label>Daily backups</Field.Label>
      <Field.Description>Always on for this plan.</Field.Description>
    </Field.Content>
  </Field>
</template>
