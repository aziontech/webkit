<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const httpsOnly = ref(false)
</script>

<template>
  <Field
    orientation="horizontal"
    invalid
    class="max-w-(--container-xs)"
  >
    <Switch v-model="httpsOnly" />
    <Field.Content>
      <Field.Label>HTTPS only</Field.Label>
      <Field.Error>
        Turn on HTTPS only: this domain sends an HSTS header, so plain HTTP requests fail.
      </Field.Error>
    </Field.Content>
  </Field>
</template>
