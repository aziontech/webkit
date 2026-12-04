<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const deployAlerts = ref(false)
  const billingAlerts = ref(true)
  const publicProfile = ref(false)
  const publicRepository = ref(true)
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
        v-model="publicProfile"
        variant="privacy"
      />
      <Field.Label>Public profile</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="publicRepository"
        variant="privacy"
      />
      <Field.Label>Public repository</Field.Label>
    </Field>
  </Field.Group>
</template>
