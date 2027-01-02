<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const auditLog = ref(false)
  const mfa = ref(true)
</script>

<template>
  <Field.Group class="max-w-(--container-xs)">
    <Field
      orientation="horizontal"
      disabled
    >
      <Switch
        v-model="auditLog"
        disabled
      />
      <Field.Label>Export the audit log</Field.Label>
    </Field>
    <Field
      orientation="horizontal"
      disabled
    >
      <Switch
        v-model="mfa"
        disabled
      />
      <Field.Label>Require multi-factor authentication</Field.Label>
    </Field>
  </Field.Group>
</template>
