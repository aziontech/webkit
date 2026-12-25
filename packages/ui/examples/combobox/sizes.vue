<script setup>
  import Combobox from '@aziontech/ui/combobox'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const small = ref('')
  const medium = ref('')
  const large = ref('')
  const options = [{ value: 'us-east-1' }, { value: 'us-west-2' }, { value: 'eu-west-1' }]
</script>

<template>
  <div class="flex max-w-(--container-xs) flex-col gap-(--spacing-sm)">
    <Field>
      <Field.Label>Primary region</Field.Label>
      <Combobox
        v-model="small"
        :options="options"
        size="small"
        placeholder="Select a region"
      />
    </Field>
    <Field>
      <Field.Label>Secondary region</Field.Label>
      <Combobox
        v-model="medium"
        :options="options"
        size="medium"
        placeholder="Select a region"
      />
    </Field>
    <Field>
      <Field.Label>Backup region</Field.Label>
      <Combobox
        v-model="large"
        :options="options"
        size="large"
        placeholder="Select a region"
      />
    </Field>
  </div>
</template>
