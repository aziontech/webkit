<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const deployAlerts = ref(false)
  const billingAlerts = ref(true)
  const privateProfile = ref(false)
  const privateRepository = ref(true)
</script>

<template>
  <Field.Group class="max-w-(--container-xs)">
    <Field orientation="horizontal">
      <Switch
        v-model="deployAlerts"
        variant="default"
      />
      <Field.Label>Deploy alerts</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="billingAlerts"
        variant="default"
      />
      <Field.Label>Billing alerts</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="privateProfile"
        variant="privacy"
      />
      <Field.Label>Private profile</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="privateRepository"
        variant="privacy"
      />
      <Field.Label>Private repository</Field.Label>
    </Field>
  </Field.Group>
</template>
